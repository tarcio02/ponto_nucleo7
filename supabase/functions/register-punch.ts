import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type PunchType = "in" | "out";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-internal-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

function requireInternalSecret(req: Request) {
  const received = req.headers.get("x-internal-secret");
  const expected = Deno.env.get("INTERNAL_EDGE_SECRET");

  if (!expected)
    return json({ ok: false, error: "SERVER_MISCONFIG_INTERNAL_SECRET" }, 500);
  if (received !== expected)
    return json({ ok: false, error: "UNAUTHORIZED" }, 401);
  return null;
}

/** Aceita "data:image/jpeg;base64,..." ou base64 puro */
function normalizeBase64(input: string) {
  const idx = input.indexOf("base64,");
  return idx >= 0 ? input.slice(idx + "base64,".length) : input;
}

/** Kairos Verify: sucesso quando transaction.status === "success" */
function parseKairosVerify(data: any): {
  success: boolean;
  confidence: number | null;
  rawStatus?: string;
} {
  const transaction = data?.images?.[0]?.transaction;
  const status = transaction?.status;
  const confidence =
    typeof transaction?.confidence === "number" ? transaction.confidence : null;

  return {
    success: String(status || "").toLowerCase() === "success",
    confidence,
    rawStatus: status,
  };
}

/** converte confidence pra porcentagem 0..100 */
function toPercent(confidence: number | null): number | null {
  if (typeof confidence !== "number" || !Number.isFinite(confidence))
    return null;
  const p =
    confidence <= 1 ? Math.round(confidence * 100) : Math.round(confidence);
  return Math.max(0, Math.min(100, p));
}

/** Intervalo mínimo entre batidas (anti-duplicidade). Default: 120s */
function getMinIntervalSeconds() {
  const raw = Deno.env.get("MIN_PUNCH_INTERVAL_SECONDS");
  const n = raw ? Number(raw) : 120;
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 120;
}

/** Threshold mínimo de semelhança (em %) */
function getMinFaceMatchPercent() {
  const raw = Deno.env.get("MIN_FACE_MATCH_PERCENT");
  const n = raw ? Number(raw) : 50;
  return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.floor(n))) : 50;
}

serve(async (req) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);
  }

  // Proteção por secret interno
  const authError = requireInternalSecret(req);
  if (authError) return authError;

  try {
    const body = await req.json().catch(() => null);

    const employee_code = body?.employee_code;
    const image_base64 = body?.image_base64;

    // type NÃO vem mais do app (a função decide automaticamente)
    if (!employee_code || typeof employee_code !== "string") {
      return json({ ok: false, error: "EMPLOYEE_CODE_REQUIRED" }, 400);
    }
    if (!image_base64 || typeof image_base64 !== "string") {
      return json({ ok: false, error: "IMAGE_REQUIRED" }, 400);
    }

    const code = employee_code.trim();
    if (!code) return json({ ok: false, error: "EMPLOYEE_CODE_REQUIRED" }, 400);

    // Supabase com Service Role
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // 1) Valida colaborador
    const { data: profile, error: profErr } = await supabase
      .from("profiles")
      .select("employee_code, active, full_name")
      .eq("employee_code", code)
      .maybeSingle();

    if (profErr) {
      return json(
        {
          ok: false,
          error: "DB_PROFILE_READ_FAILED",
          details: profErr.message,
        },
        500,
      );
    }
    if (!profile) return json({ ok: false, error: "EMPLOYEE_NOT_FOUND" }, 404);
    if (profile.active === false)
      return json({ ok: false, error: "EMPLOYEE_INACTIVE" }, 403);

    // 2) Busca último punch (para alternar in/out e bloquear duplicidade)
    const { data: lastPunch, error: lastErr } = await supabase
      .from("punches")
      .select("type, created_at")
      .eq("employee_code", code)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (lastErr) {
      return json(
        {
          ok: false,
          error: "DB_LAST_PUNCH_READ_FAILED",
          details: lastErr.message,
        },
        500,
      );
    }

    // 2.1) Anti-duplicidade: bloqueia se última batida foi há menos de X segundos
    const minIntervalSeconds = getMinIntervalSeconds();
    if (minIntervalSeconds > 0 && lastPunch?.created_at) {
      const lastAt = new Date(lastPunch.created_at).getTime();
      const now = Date.now();
      const diffSeconds = Math.floor((now - lastAt) / 1000);

      if (
        Number.isFinite(lastAt) &&
        diffSeconds >= 0 &&
        diffSeconds < minIntervalSeconds
      ) {
        const wait = minIntervalSeconds - diffSeconds;
        return json(
          {
            ok: false,
            error: "PUNCH_TOO_SOON",
            message: `Aguarde ${wait}s para registrar novamente.`,
            wait_seconds: wait,
            last_punch_at: lastPunch.created_at,
            last_punch_type: lastPunch.type,
          },
          429,
        );
      }
    }

    // 2.2) Decide automaticamente próximo tipo
    let nextType: PunchType = "in";
    if (lastPunch?.type === "in") nextType = "out";
    if (lastPunch?.type === "out") nextType = "in";

    // 3) Verificação facial (Kairos)
    const verifyUrl = Deno.env.get("KAIROS_VERIFY_URL");
    const accessToken = Deno.env.get("KAIROS_ACCESS_TOKEN");
    if (!verifyUrl || !accessToken) {
      return json({ ok: false, error: "SERVER_MISCONFIG_KAIROS" }, 500);
    }

    const base64 = normalizeBase64(image_base64);

    // Mesma gallery usada no enroll
    const gallery_name = "foto_da_galera";

    const kairosResp = await fetch(verifyUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        image: base64,
        subject_id: code,
        gallery_name,
      }),
    });

    const kairosData = await kairosResp.json().catch(() => ({}));

    // Erros explícitos da Kairos
    const kairosErrors = kairosData?.Errors;
    if (
      !kairosResp.ok ||
      (Array.isArray(kairosErrors) && kairosErrors.length > 0)
    ) {
      return json(
        {
          ok: false,
          error: "KAIROS_VERIFY_FAILED",
          details:
            kairosErrors?.[0]?.Message ??
            kairosErrors?.[0]?.message ??
            "Unknown Kairos error",
        },
        502,
      );
    }

    const parsed = parseKairosVerify(kairosData);
    const face_match_percent = toPercent(parsed.confidence);
    const minFaceMatchPercent = getMinFaceMatchPercent();

    // Falha técnica do reconhecimento / score ausente
    if (!parsed.success || face_match_percent === null) {
      return json(
        {
          ok: false,
          error: "FACE_NOT_MATCH",
          match: false,
          confidence: parsed.confidence,
          face_match_percent,
          status: parsed.rawStatus ?? null,
        },
        401,
      );
    }

    // Regra de negócio: semelhança abaixo do mínimo
    if (face_match_percent < minFaceMatchPercent) {
      return json(
        {
          ok: false,
          error: "FACE_MATCH_BELOW_THRESHOLD",
          match: false,
          confidence: parsed.confidence,
          face_match_percent,
          min_required: minFaceMatchPercent,
          status: parsed.rawStatus ?? null,
          message: `Semelhança insuficiente (${face_match_percent}%).`,
        },
        401,
      );
    }

    // 4) Grava o punch no banco
    const { data: punch, error: punchErr } = await supabase
      .from("punches")
      .insert({
        employee_code: code,
        type: nextType, // alternância automática
        matched: true,
        score: parsed.confidence,
        meta: {
          user_agent: req.headers.get("user-agent"),
          kairos_status: parsed.rawStatus ?? "success",
          gallery_name,
          last_punch_type: lastPunch?.type ?? null,
          last_punch_at: lastPunch?.created_at ?? null,
          min_interval_seconds: minIntervalSeconds,
          min_face_match_percent: minFaceMatchPercent,
          face_match_percent,
        },
      })
      .select("id, created_at, type")
      .single();

    if (punchErr) {
      return json(
        {
          ok: false,
          error: "DB_PUNCH_INSERT_FAILED",
          details: punchErr.message,
        },
        500,
      );
    }

    return json({
      ok: true,
      match: true,
      punch_id: punch.id,
      created_at: punch.created_at,
      type: punch.type, // informa se foi in/out
      punch_type: punch.type, // compatível com app
      employee_code: code,
      employee_name: profile.full_name ?? null,
      confidence: parsed.confidence,
      face_match_percent,
      min_required: minFaceMatchPercent,
    });
  } catch (e) {
    return json(
      { ok: false, error: "UNEXPECTED", details: String(e?.message ?? e) },
      500,
    );
  }
});
