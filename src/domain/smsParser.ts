/** On-device SMS notification parser for bKash, Nagad, Rocket, Upay and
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

/** Known Bangladeshi MFS & bank packages/titles. */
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

/** Regex patterns for extracting trxId from various provider formats. */
const TRX_ID_PATTERNS = [
  /TrxID[:. ]*([A-Za-z0-9]{8,20})/i,
  /Trx ID[:. ]*([A-Za-z0-9]{8,20})/i,
  /Transaction ID[:. ]*([A-Za-z0-9]{8,20})/i,
  /Txn ID[:. ]*([A-Za-z0-9]{8,20})/i,
  /Transaction Id[:. ]*([A-Za-z0-9]{8,20})/i,
  /Ref[:. ]*([A-Za-z0-9]{8,20})/i,
  /Reference[:. ]*([A-Za-z0-9]{8,20})/i,
  /Ref No[:. ]*([A-Za-z0-9]{8,20})/i,
  /Reference No[:. ]*([A-Za-z0-9]{8,20})/i,
  /Transaction Ref[:. ]*([A-Za-z0-9]{8,20})/i,
  /Txn Ref[:. ]*([A-Za-z0-9]{8,20})/i,
];

/** Extract transaction ID from text (first matching pattern). */
export function extractTrxId(text: string): string | undefined {
  for (const pattern of TRX_ID_PATTERNS) {
    const match = text.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }
  return undefined;
}

/** Extract transaction type (income/expense) from text. */
export function extractTransactionType(text: string): 'income' | 'expense' | null {
  const lower = text.toLowerCase();

  // Income patterns
  if (
    /\b(cash in|received money|got taka|deposit|credited|credit)\b/i.test(text) ||
    lower.includes('ঠিক নেওয়া') ||
    lower.includes('সম্পাদিত') ||
    lower.includes('জমা') ||
    lower.includes('dena')
  ) {
    return 'income';
  }

  // Expense patterns
  if (
    /\b(cash out|send money|withdrawal|debited|debit|payment|purchase)\b/i.test(text) ||
    lower.includes('পাঠানো হয়েছে') ||
    lower.includes('উর্ধ্বে') ||
    lower.includes('sent')
  ) {
    return 'expense';
  }

  return null;
}

/** Normalize Bangla digits to Western digits in text. */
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

/** Extract amount from text; returns integer paisa. */
export function extractAmount(text: string): number | null {
  const normalized = normalizeDigits(text);

  // Patterns: ৳100.00, Tk 100, 100 BDT, ৳ 1,234.56
  const patterns = [
    /(?:৳|tk|taka|টাকা)\s*(\d{1,10}(?:[,.]\d{1,2})?)/i,
    /(\d{1,10}(?:[,.]\d{1,2})?)\s*(?:BDT|bdt|taka|tk)/i,
    /(\d{1,10}(?:[,.]\d{1,2})?)/,
  ];

  for (const pattern of patterns) {
    const match = normalized.match(pattern);
    if (match?.[1]) {
      let amountStr = match[1].replace(/,/g, '');
      // Normalize separator
      if (amountStr.includes(',')) {
        const parts = amountStr.split(',');
        if (parts.length > 1) {
          amountStr = parts.join('.');
        }
      }
      const amount = parseFloat(amountStr);
      if (isFinite(amount) && amount > 0 && amount <= 1000000000) {
        // Round to integer paisa
        return Math.round(amount * 100);
      }
    }
  }
  return null;
}

/** Detect provider from known package names. */
export function detectProvider(text: string): string | null {
  const lower = text.toLowerCase();
  for (const provider of ['bKash', 'Nagad', 'Rocket', 'Upay', 'DBBL', 'UCB', 'City Bank', 'BRAC', 'Islami Bank', 'Dutch-Bangla']) {
    if (lower.includes(provider.toLowerCase())) {
      return provider;
    }
  }
  return null;
}

/** Parse an SMS message into a ParsedSmsTransaction (if recognized). */
export function parseSmsMessage(rawMessage: string): ParsedSmsTransaction | null {
  const message = rawMessage.trim();
  if (!message) return null;

  const provider = detectProvider(message);
  if (!provider) return null;

  const type = extractTransactionType(message);
  if (!type) return null;

  const amount = extractAmount(message);
  if (amount === null) return null;

  const trxId = extractTrxId(message);

  // Extract counter party / merchant (rough heuristic)
  let counterParty: string | undefined;
  const merchantMatch = message.match(/(?:to|from|merchant|shop|store|agent)[:\s]+([A-Za-z0-9\s,।]{2,80})/i);
  if (merchantMatch?.[1]) {
    counterParty = merchantMatch[1].trim();
  }

  // Extract date (YYYY-MM-DD or known formats)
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

/** Queue a parsed transaction into pending storage (dedup by trxId). */
export function queuePendingTransaction(transaction: ParsedSmsTransaction): boolean {
  try {
    const existing = localStorage.getItem(SMS_PARSER_STORAGE_KEY);
    let pending: ParsedSmsTransaction[] = existing ? JSON.parse(existing) : [];

    if (transaction.trxId) {
      const exists = pending.some((t) => t.trxId === transaction.trxId);
      if (exists) return false; // Already queued (duplicate)
    }

    pending.push(transaction);
    // Keep max 100 pending transactions
    if (pending.length > 100) pending = pending.slice(-100);

    localStorage.setItem(SMS_PARSER_STORAGE_KEY, JSON.stringify(pending));
    return true;
  } catch {
    return false;
  }
}

/** Get all pending parsed transactions. */
export function getPendingParsedTransactions(): ParsedSmsTransaction[] {
  try {
    const existing = localStorage.getItem(SMS_PARSER_STORAGE_KEY);
    if (!existing) return [];
    return JSON.parse(existing);
  } catch {
    return [];
  }
}

/** Clear all pending parsed transactions. */
export function clearPendingTransactions(): void {
  try {
    localStorage.removeItem(SMS_PARSER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
