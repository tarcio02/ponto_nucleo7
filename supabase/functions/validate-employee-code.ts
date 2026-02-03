import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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
    const { employee_code } = await req.json();

    if (!employee_code || typeof employee_code !== "string") {
      return json({ ok: false, error: "EMPLOYEE_CODE_REQUIRED" }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("employee_code, full_name, active")
      .eq("employee_code", employee_code)
      .maybeSingle();

    if (error) {
      return json(
        { ok: false, error: "DB_READ_FAILED", details: error.message },
        500,
      );
    }

    if (!profile) {
      return json({ ok: false, error: "EMPLOYEE_NOT_FOUND" }, 404);
    }

    if (profile.active === false) {
      return json({ ok: false, error: "EMPLOYEE_INACTIVE" }, 403);
    }

    return json({
      ok: true,
      employee_code: profile.employee_code,
      full_name: profile.full_name,
    });
  } catch (e) {
    return json(
      { ok: false, error: "UNEXPECTED", details: String(e?.message ?? e) },
      500,
    );
  }
});
