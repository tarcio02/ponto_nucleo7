import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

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

  if (!expected) {
    return json({ ok: false, error: "SERVER_MISCONFIG_INTERNAL_SECRET" }, 500);
  }
  if (received !== expected) {
    return json({ ok: false, error: "UNAUTHORIZED" }, 401);
  }
  return null;
}

function safeString(x: unknown) {
  return typeof x === "string" ? x : "";
}

function parseKairosError(respOk: boolean, data: any) {
  const errors = data?.Errors;
  if (Array.isArray(errors) && errors.length > 0) {
    const msg = errors?.[0]?.Message ?? errors?.[0]?.message ?? "KAIROS_ERROR";
    return { ok: false, error: String(msg) };
  }
  if (!respOk) return { ok: false, error: "HTTP_NOT_OK" };
  return { ok: true as const };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);
  }

  const authError = requireInternalSecret(req);
  if (authError) return authError;

  try {
    const detectUrl = Deno.env.get("KAIROS_DETECT_URL");
    const appId = Deno.env.get("KAIROS_APP_ID");
    const appKey = Deno.env.get("KAIROS_APP_KEY");

    if (!detectUrl || !appId || !appKey) {
      return json({ ok: false, error: "SERVER_MISCONFIG_KAIROS_DETECT" }, 500);
    }

    const body = await req.json().catch(() => ({}));
    const image_base64 = safeString(body?.image_base64);
    const image_url = safeString(body?.image_url);
    const min_head_scale = Number(body?.min_head_scale ?? 0) || 0;

    if (!image_base64 && !image_url) {
      return json({ ok: false, error: "MISSING_IMAGE" }, 400);
    }

    const payload: Record<string, unknown> = {
      image: image_base64 || image_url,
    };

    if (min_head_scale > 0) {
      payload.minHeadScale = min_head_scale;
    }

    const kairosResp = await fetch(detectUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        app_id: appId,
        app_key: appKey,
      },
      body: JSON.stringify(payload),
    });

    const kairosData = await kairosResp.json().catch(() => ({}));
    const parsed = parseKairosError(kairosResp.ok, kairosData);
    if (!parsed.ok) {
      return json({ ok: false, error: parsed.error, raw: kairosData }, 400);
    }

    const image = kairosData?.images?.[0];
    const faces = Array.isArray(image?.faces) ? image.faces : [];
    const face = faces?.[0] ?? null;

    if (!face) {
      return json({
        ok: true,
        face_found: false,
        suggestion: "NO_FACE",
        raw: kairosData,
      });
    }

    const normalized = {
      topLeftX: face?.topLeftX ?? null,
      topLeftY: face?.topLeftY ?? null,
      width: face?.width ?? null,
      height: face?.height ?? null,
      quality: face?.quality ?? null,
      yaw: face?.yaw ?? null,
      pitch: face?.pitch ?? null,
      roll: face?.roll ?? null,
    };

    return json({
      ok: true,
      face_found: true,
      face: normalized,
      suggestion: "OK",
      raw: kairosData,
    });
  } catch (e) {
    return json(
      { ok: false, error: "UNEXPECTED", details: String(e?.message ?? e) },
      500,
    );
  }
});
