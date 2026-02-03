import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type QueueStatus = "pending" | "processing" | "success" | "failed";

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

/**
 * Decide se a resposta da Kairos foi sucesso.
 * Em geral, Kairos retorna algo com "Errors" quando falha.
 * Como os formatos variam, aqui usamos uma lógica robusta:
 * - Se existir "Errors" (array com itens), consideramos falha
 * - Se existir images[0].transaction.status === "success", sucesso
 * - Caso contrário, se HTTP não for ok, falha
 */
function parseKairosEnroll(
respOk: boolean,
data: any,
): { success: boolean; reason?: string } {
const errors = data?.Errors;
if (Array.isArray(errors) && errors.length > 0) {
const msg = errors?.[0]?.Message ?? errors?.[0]?.message ?? "KAIROS_ERROR";
return { success: false, reason: String(msg) };
}

const status = data?.images?.[0]?.transaction?.status;
if (typeof status === "string") {
if (status.toLowerCase() === "success") return { success: true };
return { success: false, reason: `transaction.status=${status}` };
}

if (!respOk) return { success: false, reason: "HTTP_NOT_OK" };

// Se não veio nada explícito de erro e HTTP ok, assume sucesso
return { success: true };
}

serve(async (req) => {
// CORS preflight
if (req.method === "OPTIONS") {
return new Response(null, { status: 204, headers: corsHeaders });
}

if (req.method !== "POST") {
return json({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);
}

// 🔐 Protege a função (recomendado)
const authError = requireInternalSecret(req);
if (authError) return authError;

try {
const body = await req.json().catch(() => ({}));
const limit = Math.min(Math.max(Number(body?.limit ?? 10), 1), 50); // 1..50
const maxAttempts = Math.min(
    Math.max(Number(body?.max_attempts ?? 3), 1),
    10,
); // 1..10

const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const enrollUrl = Deno.env.get("KAIROS_ENROLL_URL");
const accessToken = Deno.env.get("KAIROS_ACCESS_TOKEN");

if (!enrollUrl || !accessToken) {
    return json({ ok: false, error: "SERVER_MISCONFIG_KAIROS_ENROLL" }, 500);
}

// 1) Busca itens pendentes
const { data: items, error: readErr } = await supabase
    .from("kairos_enroll_queue")
    .select("id, employee_code, url_image, gallery_name, attempts, status")
    .eq("status", "pending" as QueueStatus)
    .lt("attempts", maxAttempts)
    .order("created_at", { ascending: true })
    .limit(limit);

if (readErr) {
    return json(
    { ok: false, error: "DB_QUEUE_READ_FAILED", details: readErr.message },
    500,
    );
}

if (!items || items.length === 0) {
    return json({
    ok: true,
    processed: 0,
    success: 0,
    failed: 0,
    message: "NO_PENDING_ITEMS",
    });
}

// 2) Marca como processing (best-effort)
const ids = items.map((i: any) => i.id);
const { error: markErr } = await supabase
    .from("kairos_enroll_queue")
    .update({
    status: "processing" as QueueStatus,
    updated_at: new Date().toISOString(),
    })
    .in("id", ids);

if (markErr) {
    return json(
    {
        ok: false,
        error: "DB_QUEUE_MARK_PROCESSING_FAILED",
        details: markErr.message,
    },
    500,
    );
}

let successCount = 0;
let failedCount = 0;

// 3) Processa um a um (mais simples e confiável)
for (const item of items) {
    const id = item.id as string;
    const employee_code = safeString(item.employee_code);
    const url_image = safeString(item.url_image);
    const gallery_name = safeString(item.gallery_name) || "foto_da_galera";
    const attempts = Number(item.attempts ?? 0);

    if (!employee_code || !url_image) {
    failedCount++;
    await supabase
        .from("kairos_enroll_queue")
        .update({
        status: "failed" as QueueStatus,
        attempts: attempts + 1,
        last_error: "MISSING_EMPLOYEE_CODE_OR_URL_IMAGE",
        updated_at: new Date().toISOString(),
        })
        .eq("id", id);
    continue;
    }

    // 3.1) Chama Kairos Enroll
    const kairosResp = await fetch(enrollUrl, {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
        image: url_image, // ✅ URL da imagem
        subject_id: employee_code, // ✅ employee_code como subject_id
        gallery_name, // ✅ foto_da_galera
    }),
    });

    const kairosData = await kairosResp.json().catch(() => ({}));
    const parsed = parseKairosEnroll(kairosResp.ok, kairosData);

    if (parsed.success) {
    successCount++;
    await supabase
        .from("kairos_enroll_queue")
        .update({
        status: "success" as QueueStatus,
        attempts: attempts + 1,
        last_error: null,
        last_response: kairosData,
        updated_at: new Date().toISOString(),
        })
        .eq("id", id);
    } else {
    failedCount++;
    await supabase
        .from("kairos_enroll_queue")
        .update({
        // Você pode escolher: "failed" ou voltar pra "pending" pra tentar depois
        status: (attempts + 1 >= maxAttempts
            ? "failed"
            : "pending") as QueueStatus,
        attempts: attempts + 1,
        last_error: parsed.reason ?? "ENROLL_FAILED",
        last_response: kairosData,
        updated_at: new Date().toISOString(),
        })
        .eq("id", id);
    }
}

return json({
    ok: true,
    processed: items.length,
    success: successCount,
    failed: failedCount,
    limit,
    max_attempts: maxAttempts,
});
} catch (e) {
return json(
    { ok: false, error: "UNEXPECTED", details: String(e?.message ?? e) },
    500,
);
}
});
