/**
 * Formats monetary amounts in Turkish Lira (TL) or configured store currency.
 */
export function formatCurrency(amount: number, showSymbol: boolean = true): string {
  const rounded = Number(amount || 0).toFixed(2);
  const parts = rounded.split('.');
  // Add comma separators
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const formatted = parts.join('.');

  return showSymbol ? `${formatted} TL` : formatted;
}

/**
 * Format currency with Arabic currency notation if preferred or standard TL
 */
export function formatTL(amount: number): string {
  return `${Number(amount || 0).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} TL`;
}
