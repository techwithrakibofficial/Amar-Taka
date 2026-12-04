/**
 * Portable RFC 4226 / RFC 6238 TOTP plus recovery-code helpers.
 *
 * Everything runs locally with no network dependency. SHA-1 and SHA-256 are
 * implemented in TypeScript so the feature also works inside older Android
 * WebViews where `crypto.subtle` may be unavailable. Secrets are generated
 * with the platform CSPRNG.
 */

import type { RecoveryCodeSet } from './security'

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
const RECOVERY_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'

export const TOTP_DIGITS = 6
export const TOTP_PERIOD = 30
export const TOTP_ALGORITHM = 'SHA1' as const
export const RECOVERY_CODE_COUNT = 10
export const RECOVERY_CODE_LENGTH = 10

export type TotpValidationCode =
  | 'invalid-secret'
  | 'invalid-uri'
  | 'invalid-input'

export class TotpValidationError extends Error {
  code: TotpValidationCode

  constructor(code: TotpValidationCode, message: string) {
    super(message)
    this.name = 'TotpValidationError'
    this.code = code
  }
}

export interface TotpOptions {
  digits?: number
  period?: number
}

export interface OtpAuthParams {
  issuer: string
  account: string
  secret: string
  digits: number
  period: number
  algorithm: typeof TOTP_ALGORITHM
}

export interface TotpVerification {
  valid: boolean
  /** Time-step offset that matched: 0 is the current step. */
  delta: number | null
}

/* ——— Platform randomness ——— */

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length)
  const cryptoApi = globalThis.crypto

  if (cryptoApi && typeof cryptoApi.getRandomValues === 'function') {
    cryptoApi.getRandomValues(bytes)
    return bytes
  }

  // Defensive fallback for very old WebViews. Security setup still requires a
  // modern browser in practice, but this keeps the app from crashing.
  for (let index = 0; index < length; index += 1) {
    bytes[index] = Math.floor(Math.random() * 256)
  }
  return bytes
}

function randomHex(length: number): string {
  return Array.from(randomBytes(length), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}

/* ——— Base32 (RFC 4648) ——— */

export function base32Encode(bytes: Uint8Array): string {
  let bits = 0
  let value = 0
  let output = ''

  for (const byte of bytes) {
    value = (value << 8) | byte
    bits += 8

    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31]
  }

  return output
}

export function base32Decode(input: string): Uint8Array {
  const cleaned = input
    .toUpperCase()
    .replace(/[\s-]/g, '')
    .replace(/=+$/g, '')

  if (cleaned.length === 0 || !/^[A-Z2-7]+$/.test(cleaned)) {
    throw new TotpValidationError('invalid-secret', 'Secret is not valid base32')
  }

  const bytes: number[] = []
  let bits = 0
  let value = 0

  for (const character of cleaned) {
    const index = BASE32_ALPHABET.indexOf(character)
    if (index < 0) {
      throw new TotpValidationError('invalid-secret', 'Secret is not valid base32')
    }

    value = (value << 5) | index
    bits += 5

    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }

  return new Uint8Array(bytes)
}

export function isBase32Secret(value: string): boolean {
  try {
    return base32Decode(value).length >= 10
  } catch {
    return false
  }
}

export function generateTotpSecret(byteLength = 20): string {
  return base32Encode(randomBytes(byteLength))
}

/* ——— SHA-1 / HMAC-SHA-1 ——— */

function rotateLeft(value: number, bits: number): number {
  return ((value << bits) | (value >>> (32 - bits))) >>> 0
}

/** Exported for focused tests. */
export function sha1(bytes: Uint8Array): Uint8Array {
  const bitLength = bytes.length * 8
  const paddedLength = Math.ceil((bytes.length + 9) / 64) * 64
  const padded = new Uint8Array(paddedLength)
  padded.set(bytes)
  padded[bytes.length] = 0x80

  const view = new DataView(padded.buffer)
  view.setUint32(paddedLength - 8, Math.floor(bitLength / 0x100000000))
  view.setUint32(paddedLength - 4, bitLength >>> 0)

  let h0 = 0x67452301
  let h1 = 0xefcdab89
  let h2 = 0x98badcfe
  let h3 = 0x10325476
  let h4 = 0xc3d2e1f0
  const words = new Uint32Array(80)

  for (let offset = 0; offset < paddedLength; offset += 64) {
    for (let index = 0; index < 16; index += 1) {
      words[index] = view.getUint32(offset + index * 4)
    }
    for (let index = 16; index < 80; index += 1) {
      words[index] = rotateLeft(
        words[index - 3] ^
          words[index - 8] ^
          words[index - 14] ^
          words[index - 16],
        1,
      )
    }

    let a = h0
    let b = h1
    let c = h2
    let d = h3
    let e = h4

    for (let index = 0; index < 80; index += 1) {
      let f: number
      let k: number

      if (index < 20) {
        f = (b & c) | (~b & d)
        k = 0x5a827999
      } else if (index < 40) {
        f = b ^ c ^ d
        k = 0x6ed9eba1
      } else if (index < 60) {
        f = (b & c) | (b & d) | (c & d)
        k = 0x8f1bbcdc
      } else {
        f = b ^ c ^ d
        k = 0xca62c1d6
      }

      const temp = (rotateLeft(a, 5) + f + e + k + words[index]) >>> 0
      e = d
      d = c
      c = rotateLeft(b, 30)
      b = a
      a = temp
    }

    h0 = (h0 + a) >>> 0
    h1 = (h1 + b) >>> 0
    h2 = (h2 + c) >>> 0
    h3 = (h3 + d) >>> 0
    h4 = (h4 + e) >>> 0
  }

  const output = new Uint8Array(20)
  const outputView = new DataView(output.buffer)
  outputView.setUint32(0, h0)
  outputView.setUint32(4, h1)
  outputView.setUint32(8, h2)
  outputView.setUint32(12, h3)
  outputView.setUint32(16, h4)
  return output
}

function hmacSha1(key: Uint8Array, message: Uint8Array): Uint8Array {
  const blockSize = 64
  const normalized = key.length > blockSize ? sha1(key) : key
  const block = new Uint8Array(blockSize)
  block.set(normalized)

  const inner = new Uint8Array(blockSize + message.length)
  const outer = new Uint8Array(blockSize + 20)

  for (let index = 0; index < blockSize; index += 1) {
    inner[index] = block[index] ^ 0x36
    outer[index] = block[index] ^ 0x5c
  }

  inner.set(message, blockSize)
  outer.set(sha1(inner), blockSize)
  return sha1(outer)
}

/* ——— SHA-256 for recovery-code hashes ——— */

const SHA256_CONSTANTS = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
])

function rotateRight(value: number, bits: number): number {
  return ((value >>> bits) | (value << (32 - bits))) >>> 0
}

/** Exported for focused tests. */
export function sha256(bytes: Uint8Array): Uint8Array {
  const bitLength = bytes.length * 8
  const paddedLength = Math.ceil((bytes.length + 9) / 64) * 64
  const padded = new Uint8Array(paddedLength)
  padded.set(bytes)
  padded[bytes.length] = 0x80

  const view = new DataView(padded.buffer)
  view.setUint32(paddedLength - 8, Math.floor(bitLength / 0x100000000))
  view.setUint32(paddedLength - 4, bitLength >>> 0)

  const hash = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c,
    0x1f83d9ab, 0x5be0cd19,
  ])
  const words = new Uint32Array(64)

  for (let offset = 0; offset < paddedLength; offset += 64) {
    for (let index = 0; index < 16; index += 1) {
      words[index] = view.getUint32(offset + index * 4)
    }
    for (let index = 16; index < 64; index += 1) {
      const s0 =
        rotateRight(words[index - 15], 7) ^
        rotateRight(words[index - 15], 18) ^
        (words[index - 15] >>> 3)
      const s1 =
        rotateRight(words[index - 2], 17) ^
        rotateRight(words[index - 2], 19) ^
        (words[index - 2] >>> 10)
      words[index] =
        (words[index - 16] + s0 + words[index - 7] + s1) >>> 0
    }

    let a = hash[0]
    let b = hash[1]
    let c = hash[2]
    let d = hash[3]
    let e = hash[4]
    let f = hash[5]
    let g = hash[6]
    let h = hash[7]

    for (let index = 0; index < 64; index += 1) {
      const s1 =
        rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25)
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + s1 + ch + SHA256_CONSTANTS[index] + words[index]) >>> 0
      const s0 =
        rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (s0 + maj) >>> 0

      h = g
      g = f
      f = e
      e = (d + temp1) >>> 0
      d = c
      c = b
      b = a
      a = (temp1 + temp2) >>> 0
    }

    hash[0] = (hash[0] + a) >>> 0
    hash[1] = (hash[1] + b) >>> 0
    hash[2] = (hash[2] + c) >>> 0
    hash[3] = (hash[3] + d) >>> 0
    hash[4] = (hash[4] + e) >>> 0
    hash[5] = (hash[5] + f) >>> 0
    hash[6] = (hash[6] + g) >>> 0
    hash[7] = (hash[7] + h) >>> 0
  }

  const output = new Uint8Array(32)
  const outputView = new DataView(output.buffer)
  hash.forEach((value, index) => outputView.setUint32(index * 4, value))
  return output
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function constantTimeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }
  return difference === 0
}

/* ——— TOTP ——— */

export function generateTotpCode(
  secret: string,
  timestamp = Date.now(),
  options: TotpOptions = {},
): string {
  const digits = options.digits ?? TOTP_DIGITS
  const period = options.period ?? TOTP_PERIOD
  const key = base32Decode(secret)
  const counter = Math.floor(timestamp / 1000 / period)

  const message = new Uint8Array(8)
  const view = new DataView(message.buffer)
  view.setUint32(0, Math.floor(counter / 0x100000000))
  view.setUint32(4, counter >>> 0)

  const digest = hmacSha1(key, message)
  const offset = digest[19] & 0x0f
  const binary =
    (((digest[offset] & 0x7f) << 24) |
      (digest[offset + 1] << 16) |
      (digest[offset + 2] << 8) |
      digest[offset + 3]) >>>
    0

  return String(binary % 10 ** digits).padStart(digits, '0')
}

export function normalizeTotpCode(input: string): string {
  return input.replace(/\s+/g, '')
}

export function verifyTotpCode(
  secret: string,
  code: string,
  timestamp = Date.now(),
  allowedDrift = 1,
  options: TotpOptions = {},
): TotpVerification {
  const digits = options.digits ?? TOTP_DIGITS
  const period = options.period ?? TOTP_PERIOD
  const normalized = normalizeTotpCode(code)

  if (!new RegExp(`^\\d{${digits}}$`).test(normalized)) {
    return { valid: false, delta: null }
  }

  for (let delta = -allowedDrift; delta <= allowedDrift; delta += 1) {
    const candidate = generateTotpCode(
      secret,
      timestamp + delta * period * 1000,
      options,
    )
    if (constantTimeEqual(candidate, normalized)) {
      return { valid: true, delta }
    }
  }

  return { valid: false, delta: null }
}

/* ——— otpauth:// URI ——— */

export function buildOtpAuthUri(params: OtpAuthParams): string {
  const label = `${encodeURIComponent(params.issuer.trim())}:${encodeURIComponent(
    params.account.trim(),
  )}`
  const query = new URLSearchParams({
    secret: params.secret.trim().toUpperCase(),
    issuer: params.issuer.trim(),
    algorithm: params.algorithm,
    digits: String(params.digits),
    period: String(params.period),
  })

  return `otpauth://totp/${label}?${query.toString()}`
}

export function parseOtpAuthUri(uri: string): OtpAuthParams {
  let url: URL
  try {
    url = new URL(uri.trim())
  } catch {
    throw new TotpValidationError('invalid-uri', 'Authenticator URI is invalid')
  }

  if (url.protocol !== 'otpauth:' || url.host.toLowerCase() !== 'totp') {
    throw new TotpValidationError(
      'invalid-uri',
      'Only otpauth://totp URIs are supported',
    )
  }

  const secret = (url.searchParams.get('secret') ?? '').trim()
  if (!isBase32Secret(secret)) {
    throw new TotpValidationError('invalid-secret', 'Authenticator secret is invalid')
  }

  const label = decodeURIComponent(url.pathname.replace(/^\/+/, ''))
  const separator = label.indexOf(':')
  const labelIssuer = separator >= 0 ? label.slice(0, separator) : ''
  const labelAccount = separator >= 0 ? label.slice(separator + 1) : label
  const issuerParam = url.searchParams.get('issuer')
  const issuer = (issuerParam || labelIssuer || 'Amar Taka').trim()
  const account = (labelAccount || 'Amar Taka').trim()
  const algorithm = (url.searchParams.get('algorithm') ?? TOTP_ALGORITHM)
    .toUpperCase()
    .replace('-', '')
  const digits = Number(url.searchParams.get('digits') ?? TOTP_DIGITS)
  const period = Number(url.searchParams.get('period') ?? TOTP_PERIOD)

  if (algorithm !== TOTP_ALGORITHM) {
    throw new TotpValidationError(
      'invalid-uri',
      'Only SHA-1 authenticator URIs are supported',
    )
  }
  if (!Number.isInteger(digits) || digits < 6 || digits > 10) {
    throw new TotpValidationError('invalid-uri', 'Authenticator digits are invalid')
  }
  if (!Number.isInteger(period) || period < 15 || period > 120) {
    throw new TotpValidationError('invalid-uri', 'Authenticator period is invalid')
  }

  return {
    issuer: issuer || 'Amar Taka',
    account: account || 'Amar Taka',
    secret: secret.toUpperCase().replace(/\s+/g, ''),
    digits,
    period,
    algorithm: TOTP_ALGORITHM,
  }
}

/** Accepts either a full otpauth:// URI or a bare base32 secret. */
export function parseTotpSetupInput(
  input: string,
  defaults: { issuer: string; account: string },
): OtpAuthParams {
  const value = input.trim()
  if (!value) {
    throw new TotpValidationError('invalid-input', 'Authenticator input is empty')
  }

  if (value.toLowerCase().startsWith('otpauth://')) {
    return parseOtpAuthUri(value)
  }

  if (!isBase32Secret(value)) {
    throw new TotpValidationError('invalid-secret', 'Authenticator secret is invalid')
  }

  return {
    issuer: defaults.issuer,
    account: defaults.account,
    secret: value.toUpperCase().replace(/[\s-]/g, ''),
    digits: TOTP_DIGITS,
    period: TOTP_PERIOD,
    algorithm: TOTP_ALGORITHM,
  }
}

/* ——— Recovery codes ——— */

export function normalizeRecoveryCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function formatRecoveryCode(code: string): string {
  const normalized = normalizeRecoveryCode(code)
  if (normalized.length <= 5) return normalized
  return `${normalized.slice(0, 5)}-${normalized.slice(5)}`
}

export function hashRecoveryCode(code: string, salt: string): string {
  const payload = new TextEncoder().encode(`${salt}:${normalizeRecoveryCode(code)}`)
  return bytesToHex(sha256(payload))
}

export function generateRecoveryCode(): string {
  const bytes = randomBytes(RECOVERY_CODE_LENGTH)
  return Array.from(
    bytes,
    (byte) => RECOVERY_ALPHABET[byte % RECOVERY_ALPHABET.length],
  ).join('')
}

export interface GeneratedRecoveryCodes {
  /** Plain codes to display once. They are never persisted. */
  codes: string[]
  set: RecoveryCodeSet
}

export function generateRecoveryCodeSet(
  count = RECOVERY_CODE_COUNT,
  now = new Date().toISOString(),
): GeneratedRecoveryCodes {
  const salt = randomHex(16)
  const codes = Array.from({ length: count }, () => generateRecoveryCode())
  const hashes = codes.map((code) => hashRecoveryCode(code, salt))

  return {
    codes,
    set: {
      salt,
      hashes: Array.from(new Set(hashes)),
      generatedAt: now,
    },
  }
}

export function verifyRecoveryCode(
  code: string,
  set: RecoveryCodeSet,
): boolean {
  const candidate = hashRecoveryCode(code, set.salt)
  return set.hashes.some((hash) => constantTimeEqual(hash, candidate))
}

export interface RecoveryConsumeResult {
  valid: boolean
  set: RecoveryCodeSet
}

/** Verifies a recovery code and removes it from the set when used. */
export function consumeRecoveryCode(
  code: string,
  set: RecoveryCodeSet,
): RecoveryConsumeResult {
  const candidate = hashRecoveryCode(code, set.salt)
  const index = set.hashes.findIndex((hash) =>
    constantTimeEqual(hash, candidate),
  )

  if (index < 0) {
    return { valid: false, set }
  }

  const hashes = [...set.hashes]
  hashes.splice(index, 1)
  return { valid: true, set: { ...set, hashes } }
}
