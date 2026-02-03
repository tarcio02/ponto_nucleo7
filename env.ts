export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const EDGE_BASE_URL = `${SUPABASE_URL}/functions/v1`;
export const SIGNUP_WITH_PROFILE_URL = `${EDGE_BASE_URL}/signup-with-profile`;
