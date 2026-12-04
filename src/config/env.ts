/**
 * Build-time configuration.
 *
 * Supabase values are injected by GitHub Actions from the repository secrets
 * `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (see build-apk.yml).
 * Missing values are valid in Module 1 and simply disable cloud features.
 */
export interface AppEnv {
  supabaseUrl: string
  supabaseAnonKey: string
}

const read = (value: string | undefined): string => (value ?? '').trim()

export const appEnv: AppEnv = {
  supabaseUrl: read(import.meta.env.VITE_SUPABASE_URL),
  supabaseAnonKey: read(import.meta.env.VITE_SUPABASE_ANON_KEY),
}

export const isSupabaseConfigured: boolean = Boolean(
  appEnv.supabaseUrl && appEnv.supabaseAnonKey,
)
