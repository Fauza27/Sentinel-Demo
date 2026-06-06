export interface FormattedCurrency {
  display: string;
  full: string;
}

const BILLION = 1_000_000_000;
const MILLION = 1_000_000;

export function formatCurrencyAbbreviated(amount: number): FormattedCurrency {
  const fullFormatted = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);

  let display: string;

  if (amount >= BILLION) {
    const billions = amount / BILLION;
    display = `Rp ${billions.toFixed(1)}B`;
  } else if (amount >= MILLION) {
    const millions = amount / MILLION;
    display = `Rp ${millions.toFixed(1)}M`;
  } else {
    display = fullFormatted;
  }

  return {
    display,
    full: fullFormatted,
  };
}
