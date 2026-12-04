/** Profile directory domain: phones, social links and validation. */

export interface ProfilePhone {
  id: string
  /** Normalised international number, e.g. +8801712345678. */
  number: string
  labelEn: string
  labelBn: string
  note: string
  createdAt: string
  updatedAt: string
}

export interface PhoneDraft {
  number: string
  labelEn: string
  labelBn: string
  note: string
}

export type PhoneValidationIssue =
  | 'invalid-number'
  | 'label-en-required'
  | 'label-bn-required'
  | 'label-too-long'
  | 'note-too-long'
  | 'duplicate-number'

export const SOCIAL_PLATFORMS = [
  'facebook',
  'whatsapp',
  'telegram',
  'tiktok',
] as const

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]

export interface SocialLink {
  platform: SocialPlatform
  handle: string
  url: string
  verified: boolean
  updatedAt: string
}

export type SocialLinks = Record<SocialPlatform, SocialLink>

export interface UserProfile {
  displayName: string
  avatarDataUrl: string | null
  phones: ProfilePhone[]
  socials: SocialLinks
  updatedAt: string
}

export const PROFILE_DISPLAY_NAME_MAX = 60
export const PHONE_LABEL_MAX = 40
export const PHONE_NOTE_MAX = 120
export const AVATAR_DATA_URL_MAX = 1_600_000

export function createEmptySocialLinks(now = new Date().toISOString()): SocialLinks {
  return SOCIAL_PLATFORMS.reduce((links, platform) => {
    links[platform] = {
      platform,
      handle: '',
      url: '',
      verified: false,
      updatedAt: now,
    }
    return links
  }, {} as SocialLinks)
}

export function createEmptyProfile(now = new Date().toISOString()): UserProfile {
  return {
    displayName: '',
    avatarDataUrl: null,
    phones: [],
    socials: createEmptySocialLinks(now),
    updatedAt: now,
  }
}

/* ——— Phone numbers ——— */

/**
 * Normalises Bangladeshi and international numbers into E.164 form.
 * Local `01XXXXXXXXX` numbers become `+8801XXXXXXXXX`.
 */
export function normalizePhoneNumber(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  let cleaned = trimmed.replace(/[\s().-]/g, '')
  if (!/^\+?\d{7,17}$/.test(cleaned)) return null

  let digits = cleaned.replace(/^\+/, '')
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (!/^\d{7,15}$/.test(digits)) return null

  if (digits.startsWith('8801') && digits.length === 13) {
    return `+${digits}`
  }
  if (digits.startsWith('01') && digits.length === 11) {
    return `+88${digits}`
  }
  if (/^1[3-9]\d{8}$/.test(digits)) {
    return `+880${digits}`
  }

  return `+${digits}`
}

export function validatePhoneDraft(
  draft: PhoneDraft,
  existing: ProfilePhone[] = [],
  editingId?: string,
): PhoneValidationIssue[] {
  const issues: PhoneValidationIssue[] = []
  const number = normalizePhoneNumber(draft.number)

  if (!number) {
    issues.push('invalid-number')
  } else if (
    existing.some(
      (phone) => phone.id !== editingId && phone.number === number,
    )
  ) {
    issues.push('duplicate-number')
  }

  if (!draft.labelEn.trim()) issues.push('label-en-required')
  if (!draft.labelBn.trim()) issues.push('label-bn-required')
  if (
    draft.labelEn.trim().length > PHONE_LABEL_MAX ||
    draft.labelBn.trim().length > PHONE_LABEL_MAX
  ) {
    issues.push('label-too-long')
  }
  if (draft.note.trim().length > PHONE_NOTE_MAX) {
    issues.push('note-too-long')
  }

  return issues
}

export function formatPhoneForDisplay(number: string): string {
  const digits = number.replace(/^\+/, '')
  if (digits.startsWith('8801') && digits.length === 13) {
    return `+880 ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`
  }
  return number
}

/* ——— Social links ——— */

function stripAt(value: string): string {
  return value.trim().replace(/^@+/, '')
}

function parseUrl(value: string): URL | null {
  if (!/^https?:\/\//i.test(value.trim())) return null
  try {
    return new URL(value.trim())
  } catch {
    return null
  }
}

function extractFacebookHandle(input: string): string | null {
  const url = parseUrl(input)
  if (!url) return stripAt(input) || null

  const host = url.hostname.toLowerCase().replace(/^www\./, '')
  if (!['facebook.com', 'm.facebook.com', 'fb.com', 'fb.me'].includes(host)) {
    return null
  }

  if (url.pathname.includes('profile.php')) {
    return url.searchParams.get('id')
  }

  const segments = url.pathname.split('/').filter(Boolean)
  if (segments.length === 0) return null
  if (segments[0] === 'people' && segments.length > 1) return segments[1]
  return stripAt(segments[0]) || null
}

function extractWhatsAppHandle(input: string): string | null {
  const url = parseUrl(input)
  if (!url) return normalizePhoneNumber(input)

  const host = url.hostname.toLowerCase().replace(/^www\./, '')
  if (['wa.me', 'api.whatsapp.com'].includes(host)) {
    const fromPath = url.pathname.split('/').filter(Boolean)[0]
    const fromQuery = url.searchParams.get('phone')
    return normalizePhoneNumber(fromPath ?? fromQuery ?? '')
  }

  return null
}

function extractTelegramHandle(input: string): string | null {
  const url = parseUrl(input)
  if (!url) return stripAt(input) || null

  const host = url.hostname.toLowerCase().replace(/^www\./, '')
  if (!['t.me', 'telegram.me', 'telegram.dog'].includes(host)) return null
  const segment = url.pathname.split('/').filter(Boolean)[0]
  return segment ? stripAt(segment) : null
}

function extractTikTokHandle(input: string): string | null {
  const url = parseUrl(input)
  if (!url) return stripAt(input) || null

  const host = url.hostname.toLowerCase().replace(/^www\./, '')
  if (!['tiktok.com', 'm.tiktok.com'].includes(host)) return null
  const segment = url.pathname.split('/').filter(Boolean)[0]
  return segment ? stripAt(segment) : null
}

function normaliseHandle(
  platform: SocialPlatform,
  input: string,
): string | null {
  const value = input.trim()
  if (!value) return null

  if (platform === 'facebook') return extractFacebookHandle(value)
  if (platform === 'whatsapp') return extractWhatsAppHandle(value)
  if (platform === 'telegram') return extractTelegramHandle(value)
  return extractTikTokHandle(value)
}

/**
 * Accepts a username, phone number or profile URL and returns a canonical,
 * format-verified link. Invalid input returns null instead of guessing.
 */
export function normalizeSocialLink(
  platform: SocialPlatform,
  input: string,
): { handle: string; url: string } | null {
  const handle = normaliseHandle(platform, input)
  if (!handle) return null

  if (platform === 'facebook') {
    if (!/^[A-Za-z0-9._-]{3,80}$/.test(handle)) return null
    return { handle, url: `https://www.facebook.com/${handle}` }
  }

  if (platform === 'whatsapp') {
    const phone = normalizePhoneNumber(handle)
    if (!phone) return null
    return { handle: phone, url: `https://wa.me/${phone.replace(/^\+/, '')}` }
  }

  if (platform === 'telegram') {
    if (!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(handle)) return null
    return { handle, url: `https://t.me/${handle}` }
  }

  if (!/^[A-Za-z0-9._]{2,24}$/.test(handle)) return null
  return { handle, url: `https://www.tiktok.com/@${handle}` }
}

export function emptySocialLink(
  platform: SocialPlatform,
  now = new Date().toISOString(),
): SocialLink {
  return {
    platform,
    handle: '',
    url: '',
    verified: false,
    updatedAt: now,
  }
}

/* ——— Profile validation and merge ——— */

export function isValidDisplayName(value: string): boolean {
  const trimmed = value.trim()
  return trimmed.length > 0 && trimmed.length <= PROFILE_DISPLAY_NAME_MAX
}

export function isValidAvatarDataUrl(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length <= AVATAR_DATA_URL_MAX &&
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value)
  )
}

function newer(left: string, right: string): boolean {
  return Date.parse(left) >= Date.parse(right)
}

/**
 * Merges a local guest profile with a cloud profile without losing phone
 * numbers or social links. Newer non-empty values win for conflicting fields.
 */
export function mergeProfiles(
  local: UserProfile,
  remote: UserProfile,
  now = new Date().toISOString(),
): UserProfile {
  const remoteIsNewer = newer(remote.updatedAt, local.updatedAt)

  const displayName = local.displayName.trim()
    ? remoteIsNewer && remote.displayName.trim()
      ? remote.displayName
      : local.displayName
    : remote.displayName

  let avatarDataUrl = local.avatarDataUrl
  if (!avatarDataUrl) avatarDataUrl = remote.avatarDataUrl
  else if (remoteIsNewer && remote.avatarDataUrl) {
    avatarDataUrl = remote.avatarDataUrl
  }

  const phonesByNumber = new Map<string, ProfilePhone>()
  for (const phone of [...local.phones, ...remote.phones]) {
    const current = phonesByNumber.get(phone.number)
    if (!current || newer(phone.updatedAt, current.updatedAt)) {
      phonesByNumber.set(phone.number, phone)
    }
  }

  const socials = { ...local.socials }
  for (const platform of SOCIAL_PLATFORMS) {
    const localLink = local.socials[platform]
    const remoteLink = remote.socials[platform]
    if (!remoteLink.url) continue
    if (!localLink.url) {
      socials[platform] = remoteLink
      continue
    }
    if (newer(remoteLink.updatedAt, localLink.updatedAt)) {
      socials[platform] = remoteLink
    }
  }

  return {
    displayName,
    avatarDataUrl,
    phones: [...phonesByNumber.values()].sort((left, right) =>
      left.createdAt.localeCompare(right.createdAt),
    ),
    socials,
    updatedAt: now,
  }
}

export function profileLinkCount(profile: UserProfile): number {
  return (
    profile.phones.length +
    SOCIAL_PLATFORMS.filter((platform) => Boolean(profile.socials[platform].url))
      .length
  )
}
