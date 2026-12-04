/** Cloud persistence for ledger snapshots and profile directories. */

import type { UserProfile } from '../domain/profile'
import type { LedgerState } from '../domain/types'
import { getSupabaseClient } from '../auth/supabase'
import { parseLedgerState } from './schema'
import { parseUserProfile } from './profileStorage'
import { CLOUD_LEDGER_TABLE, CLOUD_PROFILE_TABLE } from './cloudSync'

export class CloudError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CloudError'
  }
}

async function requireClient() {
  const client = await getSupabaseClient()
  if (!client) {
    throw new CloudError('Cloud sync is not configured')
  }
  return client
}

export async function fetchCloudLedger(
  userId: string,
): Promise<LedgerState | null> {
  const client = await requireClient()
  const { data, error } = await client
    .from(CLOUD_LEDGER_TABLE)
    .select('state')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw new CloudError(error.message)
  if (!data || typeof data.state !== 'object' || data.state === null) return null

  try {
    return parseLedgerState(data.state)
  } catch {
    // Never overwrite a remote snapshot that this client cannot understand.
    return null
  }
}

export async function saveCloudLedger(
  userId: string,
  state: LedgerState,
): Promise<void> {
  const client = await requireClient()
  const { error } = await client.from(CLOUD_LEDGER_TABLE).upsert(
    {
      user_id: userId,
      state,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  )

  if (error) throw new CloudError(error.message)
}

export async function fetchCloudProfile(
  userId: string,
): Promise<UserProfile | null> {
  const client = await requireClient()
  const { data, error } = await client
    .from(CLOUD_PROFILE_TABLE)
    .select('profile')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw new CloudError(error.message)
  if (!data || typeof data.profile !== 'object' || data.profile === null) {
    return null
  }

  try {
    return parseUserProfile(data.profile)
  } catch {
    return null
  }
}

export async function saveCloudProfile(
  userId: string,
  profile: UserProfile,
): Promise<void> {
  const client = await requireClient()
  const { error } = await client.from(CLOUD_PROFILE_TABLE).upsert(
    {
      user_id: userId,
      profile,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  )

  if (error) throw new CloudError(error.message)
}
