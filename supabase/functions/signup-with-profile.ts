// supabase/functions/signup-with-profile/index.ts
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

type SignupBody = {
  full_name: string;
  email: string;
  password: string;
  employee_code: string;

  // Avatar vindo do app:
  // - avatar_base64: "data:image/jpeg;base64,...." ou base64 puro
  // - avatar_mime: "image/jpeg" (opcional, ajuda)
  avatar_base64?: string;
  avatar_mime?: string;
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type, x-internal-secret",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
    },
  });
}

function bad(message: string, code = "BAD_REQUEST", status = 400) {
  return json({ ok: false, code, message }, status);
}

function normalizeBase64(input: string) {
  // aceita "data:image/jpeg;base64,xxx" ou "xxx"
  const idx = input.indexOf("base64,");
  return idx >= 0 ? input.slice(idx + 7) : input;
}

function base64ToUint8Array(b64: string) {
  const binary = atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function guessExt(mime?: string) {
  if (!mime) return "jpg";
  if (mime.includes("png")) return "png";
  if (mime.includes("webp")) return "webp";
  return "jpg";
}

serve(async (req) => {
  if (req.method === "OPTIONS") return json({ ok: true });

  if (req.method !== "POST") {
    return bad("Method not allowed", "METHOD_NOT_ALLOWED", 405);
  }

  const INTERNAL_EDGE_SECRET = Deno.env.get("INTERNAL_EDGE_SECRET");
  const receivedSecret = req.headers.get("x-internal-secret");

  if (!INTERNAL_EDGE_SECRET || receivedSecret !== INTERNAL_EDGE_SECRET) {
    return bad("Unauthorized", "UNAUTHORIZED", 401);
  }

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
  const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    return bad("Missing Supabase env vars", "SERVER_MISCONFIG", 500);
  }

  let body: SignupBody;
  try {
    body = await req.json();
  } catch {
    return bad("Invalid JSON body", "INVALID_JSON", 400);
  }

  const full_name = body.full_name?.trim();
  const email = body.email?.trim().toLowerCase();
  const password = body.password;
  const employee_code = body.employee_code?.trim();

  if (!full_name || !email || !password || !employee_code) {
    return bad("Missing required fields", "MISSING_FIELDS", 400);
  }

  // 1) Client admin (service role) para controlar Auth + DB + Storage
  const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });

  // 2) Valida employee_code existe em employees e está ativo
  const { data: emp, error: empErr } = await admin
    .from("employees")
    .select("employee_code, full_name, job_title, active")
    .eq("employee_code", employee_code)
    .maybeSingle();

  if (empErr) {
    return bad(`Employees lookup failed: ${empErr.message}`, "DB_ERROR", 500);
  }
  if (!emp) {
    return bad("Employee code not found", "EMPLOYEE_CODE_NOT_FOUND", 404);
  }
  if (!emp.active) {
    return bad("Employee inactive", "EMPLOYEE_INACTIVE", 403);
  }

  // 3) Garante que employee_code ainda não está vinculado a um user/profile
  const { data: existingProfile, error: profErr } = await admin
    .from("profiles")
    .select("id, user_id, employee_code")
    .eq("employee_code", employee_code)
    .maybeSingle();

  if (profErr) {
    return bad(`Profiles lookup failed: ${profErr.message}`, "DB_ERROR", 500);
  }
  if (existingProfile?.user_id) {
    return bad(
      "Employee code already linked to an user",
      "EMPLOYEE_ALREADY_LINKED",
      409,
    );
  }

  // 4) Cria usuário no Auth
  const { data: created, error: authErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // se quiser exigir confirmação, mude para false
    user_metadata: {
      full_name,
      employee_code,
    },
  });

  if (authErr || !created.user) {
    return bad(
      `Auth create failed: ${authErr?.message ?? "unknown"}`,
      "AUTH_ERROR",
      500,
    );
  }

  const userId = created.user.id;

  // 5) Upload avatar no Storage (bucket foto_da_galera)
  // OBS: apesar do nome do bucket ser igual à galeria do Kairos,
  // aqui guardamos AVATAR do perfil (não é a foto do Kairos).
  let avatar_url: string | null = null;

  if (body.avatar_base64) {
    const mime = body.avatar_mime || "image/jpeg";
    const ext = guessExt(mime);
    const base64 = normalizeBase64(body.avatar_base64);
    const bytes = base64ToUint8Array(base64);

    const filePath = `avatars/${userId}/avatar.${ext}`;

    const { error: upErr } = await admin.storage
      .from("foto_da_galera")
      .upload(filePath, bytes, {
        contentType: mime,
        upsert: true,
      });

    if (upErr) {
      // Se upload falhar, apaga user criado (rollback best-effort)
      await admin.auth.admin.deleteUser(userId);
      return bad(
        `Avatar upload failed: ${upErr.message}`,
        "AVATAR_UPLOAD_FAILED",
        500,
      );
    }

    // Como bucket é privado, você pode:
    // - guardar apenas o path e gerar signed url no app quando precisar
    // OU se quiser URL pública, faça o bucket público.
    // Aqui vou salvar o PATH, que é mais seguro.
    avatar_url = filePath;
  }

  // 6) Cria profile (ou atualiza se já existia sem user_id)
  // - usa os dados do employees como fonte de verdade para job_title/active
  const profilePayload = {
    user_id: userId,
    employee_code,
    full_name: full_name || emp.full_name,
    job_title: emp.job_title ?? null,
    active: emp.active,
    avatar_url,
  };

  if (existingProfile?.id) {
    const { error: updErr } = await admin
      .from("profiles")
      .update(profilePayload)
      .eq("id", existingProfile.id);

    if (updErr) {
      await admin.auth.admin.deleteUser(userId);
      return bad(
        `Profile update failed: ${updErr.message}`,
        "PROFILE_ERROR",
        500,
      );
    }
  } else {
    const { error: insErr } = await admin
      .from("profiles")
      .insert(profilePayload);
    if (insErr) {
      await admin.auth.admin.deleteUser(userId);
      return bad(
        `Profile insert failed: ${insErr.message}`,
        "PROFILE_ERROR",
        500,
      );
    }
  }

  // 7) Retorno (você pode retornar só ok e user_id)
  return json({
    ok: true,
    user_id: userId,
    employee_code,
    avatar_path: avatar_url, // path no storage (bucket privado)
  });
});
