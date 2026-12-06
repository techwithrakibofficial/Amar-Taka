/**
 * On-device SMS notification parser for bKash, Nagad, Rocket, Upay and
 * major Bangladeshi bank notifications (BN/EN formats).
 * Parses locally and produces integer paisa amounts with trxId for dedup.
 */

export interface ParsedSmsTransaction {
  provider: string;
  amount: number; // integer paisa
  type: 'income' | 'expense';
  trxId?: string;
  counterParty?: string;
  date?: string;
  note?: string;
  message: string;
  confidence: number;
}

export const SMS_PARSER_STORAGE_KEY = 'amartaka.pendingTransactions';

export const KNOWN_TRANSACTION_PACKAGES = [
  'bKash',
  'Nagad',
  'Rocket',
  'Upay',
  'DBBL',
  'UCB',
  'City Bank',
  'BRAC',
  'Islami Bank',
  'Dutch-Bangla',
  'GP',
  'Robi',
];

const TRX_ID_PATTERNS = [
  /TrxID[:.\s]*([A-Za-z0-9]{8,20})/i,
  /Trx ID[:.\s]*([A-Za-z0-9]{8,20})/i,
  /Transaction ID[:.\s]*([A-Za-z0-9]{8,20})/i,
  /Txn ID[:.\s]*([A-Za-z0-9]{8,20})/i,
  /Txn Id[:.\s]*([A-Za-z0-9]{8,20})/i,
  /Ref[:.\s]*([A-Za-z0-9]{8,20})/i,
  /Reference[:.\s]*([A-Za-z0-9]{8,20})/i,
  /Ref No[:.\s]*([A-Za-z0-9]{8,20})/i,
  /Reference No[:.\s]*([A-Za-z0-9]{8,20})/i,
  /Transaction Ref[:.\s]*([A-Za-z0-9]{8,20})/i,
  /Txn Ref[:.\s]*([A-Za-z0-9]{8,20})/i,
];

export function extractTrxId(text: string): string | undefined {
  for (const pattern of TRX_ID_PATTERNS) {
    const match = text.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }
  return undefined;
}

export function extractTransactionType(text: string): 'income' | 'expense' | null {
  const lower = text.toLowerCase();
  if (
    /\b(cash in|received money|got taka|deposit|credited|credit)\b/i.test(text) ||
    lower.includes('received') ||
    lower.includes('জমা') ||
    lower.includes('সম্পাদিত')
  ) {
    return 'income';
  }

  if (
    /\b(cash out|send money|withdrawal|debited|debit|payment|purchase)\b/i.test(text) ||
    lower.includes('পাঠানো হয়েছে') ||
    lower.includes('sent')
  ) {
    return 'expense';
  }

  return null;
}

function normalizeDigits(text: string): string {
  const bengaliDigits = '০১২৩৪৫৬৭৮৯';
  const westernDigits = '0123456789';
  let normalized = text;
  for (let i = 0; i < bengaliDigits.length; i++) {
    if (bengaliDigits[i] !== westernDigits[i]) {
      normalized = normalized.split(bengaliDigits[i]).join(westernDigits[i]);
    }
  }
  return normalized;
}

export function extractAmount(text: string): number | null {
  const normalized = normalizeDigits(text);
  const patterns = [
    /(?:৳|tk|taka|টাকা|bdt)\s*([\d,]+(?:\.\d{1,2})?)/i,
    /([\d,]+(?:\.\d{1,2})?)\s*(?:bdt|taka|tk|টাকা|৳)/i,
    /([\d,]+(?:\.\d{1,2})?)/,
  ];
  for (const pattern of patterns) {
    const match = normalized.match(pattern);
    if (match?.[1]) {
      const clean = match[1].replace(/,/g, '');
      const amount = parseFloat(clean);
      if (isFinite(amount) && amount > 0 && amount <= 1000000000) {
        return Math.round(amount * 100);
      }
    }
  }
  return null;
}

export function detectProvider(text: string): string | null {
  const lower = text.toLowerCase();
  for (const provider of ['bKash', 'Nagad', 'Rocket', 'Upay', 'DBBL', 'UCB', 'City Bank', 'BRAC', 'Islami Bank', 'Dutch-Bangla']) {
    if (lower.includes(provider.toLowerCase())) {
      return provider;
    }
  }
  if (lower.includes('trxid') || lower.includes('fee tk')) {
    return 'bKash';
  }
  return null;
}

export function parseSmsMessage(rawMessage: string, defaultProvider?: string): ParsedSmsTransaction | null {
  const message = rawMessage.trim();
  if (!message) return null;

  const provider = detectProvider(message) || defaultProvider || (extractTrxId(message) ? 'bKash' : null);
  if (!provider) return null;

  const type = extractTransactionType(message);
  if (!type) return null;

  const amount = extractAmount(message);
  if (amount === null) return null;

  const trxId = extractTrxId(message);

  let counterParty: string | undefined;
  const merchantMatch = message.match(/(?:to|from|merchant|shop|store|agent)[:\s]+([A-Za-z0-9\s,।]{2,80})/i);
  if (merchantMatch?.[1]) {
    counterParty = merchantMatch[1].trim();
  }

  let date: string | undefined;
  const dateMatch = message.match(/\b(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\b/);
  if (dateMatch?.[1]) {
    date = dateMatch[1].replace(/\//g, '-');
  }

  return {
    provider,
    amount,
    type,
    trxId,
    counterParty,
    date,
    note: message.slice(0, 200),
    message,
    confidence: trxId ? 0.9 : 0.6,
  };
}

export function queuePendingTransaction(transaction: ParsedSmsTransaction): boolean {
  try {
    const existing = localStorage.getItem(SMS_PARSER_STORAGE_KEY);
    let pending: ParsedSmsTransaction[] = existing ? JSON.parse(existing) : [];

    if (transaction.trxId) {
      const exists = pending.some((t) => t.trxId === transaction.trxId);
      if (exists) return false;
    }

    pending.push(transaction);
    if (pending.length > 100) pending = pending.slice(-100);
    localStorage.setItem(SMS_PARSER_STORAGE_KEY, JSON.stringify(pending));
    return true;
  } catch {
    return false;
  }
}

export function getPendingParsedTransactions(): ParsedSmsTransaction[] {
  try {
    const existing = localStorage.getItem(SMS_PARSER_STORAGE_KEY);
    if (!existing) return [];
    return JSON.parse(existing);
  } catch {
    return [];
  }
}

export function clearPendingTransactions(): void {
  try {
    localStorage.removeItem(SMS_PARSER_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
