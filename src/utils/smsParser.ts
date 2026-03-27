/**
 * smsParser.ts
 * Parses transaction SMS messages to extract amount, category, and merchant.
 * This runs on the mobile device before sending data to the backend.
 */

export interface ParsedSMS {
  amount: number | null;
  category: 'credit' | 'debit' | 'unknown';
  merchantName: string;
  rawContent: string;
}

const DEBIT_KEYWORDS = ['debited', 'spent', 'paid', 'withdrawn', 'deducted', 'payment of', 'purchase'];
const CREDIT_KEYWORDS = ['credited', 'received', 'added', 'refund', 'deposit'];
const AMOUNT_REGEX = /(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i;
const MERCHANT_REGEX = /(?:at|to|from|for)\s+([A-Z][a-zA-Z\s&]+?)(?:\.|$|\s+on|\s+via|\s+ref)/;

export function parseSMS(content: string): ParsedSMS {
  const lower = content.toLowerCase();

  // Determine category
  let category: 'credit' | 'debit' | 'unknown' = 'unknown';
  if (DEBIT_KEYWORDS.some((k) => lower.includes(k))) {
    category = 'debit';
  } else if (CREDIT_KEYWORDS.some((k) => lower.includes(k))) {
    category = 'credit';
  }

  // Extract amount
  const amountMatch = content.match(AMOUNT_REGEX);
  let amount: number | null = null;
  if (amountMatch) {
    amount = parseFloat(amountMatch[1].replace(/,/g, ''));
  }

  // Extract merchant
  const merchantMatch = content.match(MERCHANT_REGEX);
  const merchantName = merchantMatch ? merchantMatch[1].trim() : '';

  return { amount, category, merchantName, rawContent: content };
}

/**
 * Calculate auto-save amount based on goal saving mode.
 */
export function calcAutoSave(
  transactionAmount: number,
  mode: 'roundoff' | 'percentage' | 'fixed',
  value: number
): number {
  switch (mode) {
    case 'roundoff': {
      const rounded = Math.ceil(transactionAmount / 10) * 10;
      return parseFloat((rounded - transactionAmount).toFixed(2));
    }
    case 'percentage':
      return parseFloat(((transactionAmount * value) / 100).toFixed(2));
    case 'fixed':
      return value;
    default:
      return 0;
  }
}
