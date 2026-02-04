import { SUPABASE_ANON_KEY, SUPABASE_URL } from "../env";

export type SupabaseSession = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: {
    id: string;
    email: string | null;
  };
};

export type SupabaseUser = {
  id: string;
  email: string | null;
};

export type Profile = {
  employee_code: string;
  full_name: string;
  job_title: string | null;
  avatar_url: string | null;
  active: boolean;
  face_enrolled?: boolean | null;
};

type SignedUrlResponse = {
  signedURL?: string;
  signedUrl?: string;
  [key: string]: unknown;
};

type SupabaseAuthError = {
  error: string;
  error_description?: string;
  message?: string;
};

export async function signInWithPassword(email: string, password: string) {
  const response = await fetch(
    `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
        // ✅ Authorization com anon key não é necessário aqui
      },
      body: JSON.stringify({ email, password }),
    },
  );

  const data = (await response.json()) as SupabaseSession | SupabaseAuthError;

  if (!response.ok) {
    const message =
      "error_description" in data
        ? (data.error_description ?? data.message)
        : "Falha ao autenticar.";
    throw new Error(message ?? "Falha ao autenticar.");
  }

  return data as SupabaseSession;
}

export async function getUser(accessToken: string) {
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = (await response.json()) as SupabaseUser | SupabaseAuthError;

  if (!response.ok) {
    const message =
      "error_description" in data
        ? (data.error_description ?? data.message)
        : "Falha ao buscar usuario.";
    throw new Error(message ?? "Falha ao buscar usuario.");
  }

  return data as SupabaseUser;
}

export async function getProfile(userId: string, accessToken: string) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/profiles`);
  url.searchParams.set(
    "select",
    "employee_code,full_name,job_title,avatar_url,active,face_enrolled",
  );

  // ✅ CORREÇÃO: agora o id da tabela profiles = auth.uid()
  url.searchParams.set("id", `eq.${userId}`);

  url.searchParams.set("limit", "1");

  const response = await fetch(url.toString(), {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.pgrst.object+json",
    },
  });

  const data = (await response.json()) as Profile | SupabaseAuthError;

  if (!response.ok) {
    const message =
      "error_description" in data
        ? (data.error_description ?? data.message)
        : "Falha ao buscar perfil.";
    throw new Error(message ?? "Falha ao buscar perfil.");
  }

  return data as Profile;
}

type FaceEnrollRow = {
  face_enrolled: boolean | null;
};

export async function getFaceEnrolled(userId: string, accessToken: string) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/profiles`);
  url.searchParams.set("select", "face_enrolled");

  // ✅ CORREÇÃO: agora o id da tabela profiles = auth.uid()
  url.searchParams.set("id", `eq.${userId}`);

  url.searchParams.set("limit", "1");

  const response = await fetch(url.toString(), {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.pgrst.object+json",
    },
  });

  const data = (await response.json()) as FaceEnrollRow | SupabaseAuthError;

  if (!response.ok) {
    const message =
      "error_description" in data
        ? (data.error_description ?? data.message)
        : "Falha ao buscar status da face.";
    throw new Error(message ?? "Falha ao buscar status da face.");
  }

  return (data as FaceEnrollRow).face_enrolled ?? null;
}

type BankHoursBalanceRow = {
  balance_minutes: number | null;
};

export async function getBankHoursBalance(accessToken: string) {
  const url = new URL(
    `${SUPABASE_URL}/rest/v1/v_bank_hours_balance_cumulative_safe`,
  );
  url.searchParams.set("select", "balance_minutes");
  url.searchParams.set("limit", "1");

  const response = await fetch(url.toString(), {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = (await response.json()) as
    | BankHoursBalanceRow[]
    | SupabaseAuthError;

  if (!response.ok) {
    const message =
      "error_description" in data
        ? (data.error_description ?? data.message)
        : "Falha ao buscar banco de horas.";
    throw new Error(message ?? "Falha ao buscar banco de horas.");
  }

  const row = Array.isArray(data) ? data[0] : undefined;
  return row?.balance_minutes ?? null;
}

function buildPublicUrl(path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const clean = path.replace(/^\/+/, "");
  return `${SUPABASE_URL}/storage/v1/object/public/${clean}`;
}

function encodePath(path: string) {
  return path
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
}

export async function getAvatarUrl(
  avatarPath: string | null,
  accessToken: string,
  bucket = "foto_da_galera",
) {
  if (!avatarPath) return null;
  if (avatarPath.startsWith("http://") || avatarPath.startsWith("https://")) {
    return avatarPath;
  }

  const encodedPath = encodePath(avatarPath);
  const response = await fetch(
    `${SUPABASE_URL}/storage/v1/object/sign/${bucket}/${encodedPath}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ expiresIn: 60 * 60 }),
    },
  );

  const data = (await response.json()) as SignedUrlResponse | SupabaseAuthError;

  if (response.ok) {
    const signed = "signedURL" in data ? data.signedURL : data.signedUrl;
    if (typeof signed === "string") {
      return signed.startsWith("http") ? signed : `${SUPABASE_URL}${signed}`;
    }
  }

  return buildPublicUrl(`${bucket}/${avatarPath}`);
}
