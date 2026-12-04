import { isTimestamp } from '../domain/validation'
import {
  SOCIAL_PLATFORMS,
  createEmptyProfile,
  createEmptySocialLinks,
  emptySocialLink,
  isValidAvatarDataUrl,
  normalizePhoneNumber,
  type ProfilePhone,
  type SocialLink,
  type SocialPlatform,
  type UserProfile,
} from '../domain/profile'
import type { StorageLike } from './ledgerStorage'

export const PROFILE_STORAGE_KEY = 'amartaka.profile'

export class ProfileValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ProfileValidationError'
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readText(value: unknown, maxLength: number): string {
  if (value === undefined || value === null) return ''
  if (typeof value !== 'string' || value.length > maxLength) {
    throw new ProfileValidationError('Profile text is invalid')
  }
  return value
}

function parsePhone(raw: unknown): ProfilePhone {
  if (!isRecord(raw)) throw new ProfileValidationError('Phone must be an object')
  if (typeof raw.id !== 'string' || raw.id.trim() === '' || raw.id.length > 120) {
    throw new ProfileValidationError('Phone id is invalid')
  }
  if (typeof raw.number !== 'string') {
    throw new ProfileValidationError('Phone number is invalid')
  }

  const number = normalizePhoneNumber(raw.number)
  if (!number) throw new ProfileValidationError('Phone number is invalid')
  if (!isTimestamp(raw.createdAt) || !isTimestamp(raw.updatedAt)) {
    throw new ProfileValidationError('Phone timestamps are invalid')
  }

  return {
    id: raw.id.trim(),
    number,
    labelEn: readText(raw.labelEn, 40).trim(),
    labelBn: readText(raw.labelBn, 40).trim(),
    note: readText(raw.note, 120).trim(),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  }
}

function parseSocial(platform: SocialPlatform, raw: unknown): SocialLink {
  if (raw === undefined || raw === null) {
    return emptySocialLink(platform)
  }
  if (!isRecord(raw)) {
    throw new ProfileValidationError('Social link is invalid')
  }
  if (!isTimestamp(raw.updatedAt)) {
    throw new ProfileValidationError('Social link timestamp is invalid')
  }

  const handle = readText(raw.handle, 120)
  const url = readText(raw.url, 300)
  if (url && !/^https:\/\//.test(url)) {
    throw new ProfileValidationError('Social link URL is invalid')
  }

  return {
    platform,
    handle,
    url,
    verified: Boolean(raw.verified) && Boolean(url),
    updatedAt: raw.updatedAt,
  }
}

export function parseUserProfile(raw: unknown): UserProfile {
  if (!isRecord(raw)) {
    throw new ProfileValidationError('Profile must be an object')
  }
  if (!isTimestamp(raw.updatedAt)) {
    throw new ProfileValidationError('Profile timestamp is invalid')
  }
  if (raw.avatarDataUrl !== null && !isValidAvatarDataUrl(raw.avatarDataUrl)) {
    throw new ProfileValidationError('Profile picture is invalid')
  }
  if (!Array.isArray(raw.phones)) {
    throw new ProfileValidationError('Profile phones must be an array')
  }
  if (!isRecord(raw.socials)) {
    throw new ProfileValidationError('Profile social links are missing')
  }

  const socials = createEmptySocialLinks(raw.updatedAt)
  for (const platform of SOCIAL_PLATFORMS) {
    socials[platform] = parseSocial(platform, raw.socials[platform])
  }

  const phones = raw.phones.map(parsePhone)
  const seen = new Set<string>()
  for (const phone of phones) {
    if (seen.has(phone.number)) {
      throw new ProfileValidationError('Profile contains duplicate phone numbers')
    }
    seen.add(phone.number)
  }

  const displayName = readText(raw.displayName, 60).trim()

  return {
    displayName,
    avatarDataUrl:
      raw.avatarDataUrl === null ? null : (raw.avatarDataUrl as string),
    phones,
    socials,
    updatedAt: raw.updatedAt,
  }
}

function browserStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadUserProfile(
  storage: StorageLike | null = browserStorage(),
  now = new Date(),
): UserProfile {
  if (!storage) return createEmptyProfile(now.toISOString())

  try {
    const raw = storage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) return createEmptyProfile(now.toISOString())
    return parseUserProfile(JSON.parse(raw))
  } catch {
    return createEmptyProfile(now.toISOString())
  }
}

export function saveUserProfile(
  profile: UserProfile,
  storage: StorageLike | null = browserStorage(),
): boolean {
  if (!storage) return false
  try {
    storage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
    return true
  } catch {
    return false
  }
}
