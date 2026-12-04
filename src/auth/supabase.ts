/**
 * Lazy Supabase browser client. Guest mode never downloads the SDK because the
 * client is imported only when both build-time environment values exist.
 */

import type { SupabaseClient } from '@supabase/supabase-js'
import { appEnv, isSupabaseConfigured } from '../config/env'

let client: SupabaseClient | null = null
let pending: Promise<SupabaseClient | null> | null = null

export function isCloudConfigured(): boolean {
  return isSupabaseConfigured
}

export async function getSupabaseClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured) return null
  if (client) return client
  if (pending) return pending

  pending = import('@supabase/supabase-js')
    .then(({ createClient }) => {
      client = createClient(appEnv.supabaseUrl, appEnv.supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'pkce',
        },
      })
      return client
    })
    .catch(() => {
      pending = null
      return null
    })

  return pending
}
