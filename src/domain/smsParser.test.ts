import { describe, expect, it, beforeEach } from 'vitest';
import {
  extractAmount,
  extractTrxId,
  extractTransactionType,
  parseSmsMessage,
  queuePendingTransaction,
  getPendingParsedTransactions,
  clearPendingTransactions,
} from './smsParser';

describe('smsParser financial extraction', () => {
  beforeEach(() => {
    clearPendingTransactions();
  });

  it('extracts amounts from western and bangla text in paisa', () => {
    expect(extractAmount('Tk 500.00')).toBe(50000);
    expect(extractAmount('৳ 1,250.50')).toBe(125050);
    expect(extractAmount('টাকা ৫০০.০০')).toBe(50000);
    expect(extractAmount('100 BDT')).toBe(10000);
  });

  it('extracts TrxID patterns', () => {
    expect(extractTrxId('Payment successful. TrxID: BL49129402')).toBe('BL49129402');
    expect(extractTrxId('Txn ID: 9A8B7C6D5E')).toBe('9A8B7C6D5E');
    expect(extractTrxId('Ref: ROCKET12345')).toBe('ROCKET12345');
  });

  it('identifies transaction types accurately', () => {
    expect(extractTransactionType('You have received money Tk 500')).toBe('income');
    expect(extractTransactionType('Cash In Tk 1000 successful')).toBe('income');
    expect(extractTransactionType('Cash Out Tk 500 to agent')).toBe('expense');
    expect(extractTransactionType('Send Money Tk 200 successful')).toBe('expense');
  });

  it('parses complete bKash notification message', () => {
    const raw = 'You have received Tk 1,500.00 from 01712345678. Fee Tk 0.00. Balance Tk 5,500.00. TrxID BL78291041 at 12/05/2026';
    const parsed = parseSmsMessage(raw);

    expect(parsed).not.toBeNull();
    expect(parsed?.amount).toBe(150000);
    expect(parsed?.trxId).toBe('BL78291041');
    expect(parsed?.type).toBe('income');
  });

  it('prevents duplicate transactions with identical TrxID', () => {
    const tx = {
      provider: 'bKash',
      amount: 50000,
      type: 'income' as const,
      trxId: 'UNIQUE_TRX_123',
      message: 'test',
      confidence: 0.9,
    };

    expect(queuePendingTransaction(tx)).toBe(true);
    expect(queuePendingTransaction(tx)).toBe(false); // Duplicate rejected

    const pending = getPendingParsedTransactions();
    expect(pending.length).toBe(1);
  });
});
