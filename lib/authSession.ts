import type { SupabaseSession } from "./supabaseAuth";
import { supabase } from "./supabase";

let currentSession: SupabaseSession | null = null;

export async function setSession(session: SupabaseSession | null) {
  currentSession = session;
}

export function getSession() {
  return currentSession;
}

/**
 * Restaura a sessão do Supabase a partir do armazenamento persistente.
 * Deve ser chamada no início das telas para garantir que getSession()
 * devolva o token válido.
 */
export async function bootstrapSession() {
  if (currentSession) return;
  const { data, error } = await supabase.auth.getSession();
  if (error) return;
  if (data?.session) {
    await setSession({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token ?? "",
      token_type: data.session.token_type ?? "bearer",
      expires_in: data.session.expires_in ?? 0,
      user: {
        id: data.session.user.id,
        email: data.session.user.email ?? null,
      },
    });
  }
}
