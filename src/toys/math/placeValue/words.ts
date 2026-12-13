const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

const below100 = (n: number): string =>
  n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '');

/** British English words for 0..1000, with "and" after the hundreds: 305 -> "three hundred and five". */
export function numberToWords(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 1000) throw new RangeError(`numberToWords expects an integer 0..1000, got ${n}`);
  if (n === 1000) return 'one thousand';
  if (n < 100) return below100(n);
  const hundreds = `${ONES[Math.floor(n / 100)]} hundred`;
  return n % 100 === 0 ? hundreds : `${hundreds} and ${below100(n % 100)}`;
}

/** Words for 0..9999 ("four thousand, two hundred and five"), used for 4-digit numbers. */
export function bigNumberToWords(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 9999) throw new RangeError(`bigNumberToWords expects an integer 0..9999, got ${n}`);
  if (n <= 1000) return numberToWords(n);
  const thousands = `${ONES[Math.floor(n / 1000)]} thousand`;
  const rest = n % 1000;
  if (rest === 0) return thousands;
  return rest < 100 ? `${thousands} and ${below100(rest)}` : `${thousands}, ${numberToWords(rest)}`;
}

/** Reads a decimal aloud: 3.47 -> "three point four seven". */
export function decimalToWords(value: number, dp: number): string {
  const [whole, frac = ''] = value.toFixed(dp).split('.');
  const digits = [...frac].map(d => ONES[Number(d)]).join(' ');
  return `${numberToWords(Number(whole))}${digits ? ` point ${digits}` : ''}`;
}
