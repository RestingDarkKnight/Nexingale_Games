/**
 * Public runtime config. Only EXPO_PUBLIC_* variables reach the app bundle,
 * and everything here is visible to anyone with the app: never put secrets here.
 */
export interface PublicEnv {
  apiUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export function readPublicEnv(source: Record<string, string | undefined>): PublicEnv {
  return {
    apiUrl: source['EXPO_PUBLIC_API_URL'] ?? 'http://localhost:8787',
    supabaseUrl: source['EXPO_PUBLIC_SUPABASE_URL'] ?? 'http://127.0.0.1:54321',
    supabaseAnonKey: source['EXPO_PUBLIC_SUPABASE_ANON_KEY'] ?? '',
  };
}
