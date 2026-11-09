import Decimal from 'decimal.js';

export interface TaxBreakdown {
  subtotal: number;
  taxAmount: number;
  total: number;
}

/**
 * Calculates tax and subtotal given inclusive retail price and tax rate (e.g. 0.20 for 20% KDV).
 */
export function calculateTaxBreakdown(grossAmount: number, taxRate: number = 0.20): TaxBreakdown {
  const gross = new Decimal(grossAmount || 0);
  const rate = new Decimal(taxRate || 0);
  const divisor = new Decimal(1).plus(rate);

  const subtotal = gross.dividedBy(divisor).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  const taxAmount = gross.minus(subtotal).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  return {
    subtotal: subtotal.toNumber(),
    taxAmount: taxAmount.toNumber(),
    total: gross.toNumber(),
  };
}

/**
 * Validates that sum of payment parts equals total invoice amount.
 */
export function validateSplitPayments(totalAmount: number, payments: Array<{ amount: number }>): boolean {
  const total = new Decimal(totalAmount);
  const sum = payments.reduce((acc, p) => acc.plus(new Decimal(p.amount || 0)), new Decimal(0));
  return total.minus(sum).abs().lessThanOrEqualTo(0.01);
}
