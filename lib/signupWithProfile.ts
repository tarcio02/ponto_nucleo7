import { SIGNUP_WITH_PROFILE_URL, SUPABASE_ANON_KEY } from "../env";

export type SignupWithProfilePayload = {
  full_name: string;
  email: string;
  password: string;
  employee_code: string;
  avatar_base64?: string;
  avatar_mime?: string;
};

type SignupWithProfileResponse = {
  ok: boolean;
  message?: string;
  [key: string]: unknown;
};

export async function signupWithProfile(payload: SignupWithProfilePayload) {
  const internalSecret = process.env.EXPO_PUBLIC_EDGE_SECRET ?? "";

  const response = await fetch(SIGNUP_WITH_PROFILE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      apikey: SUPABASE_ANON_KEY,
      "x-internal-secret": internalSecret,
    },
    body: JSON.stringify(payload),
  });

  let data: SignupWithProfileResponse | null = null;
  try {
    data = (await response.json()) as SignupWithProfileResponse;
  } catch {
    data = null;
  }

  if (!response.ok || data?.ok === false) {
    const message = data?.message ?? "Falha ao concluir cadastro.";
    throw new Error(message);
  }

  return data;
}
