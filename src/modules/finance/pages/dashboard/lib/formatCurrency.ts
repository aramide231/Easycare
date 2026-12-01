/**
 * Format a number as Nigerian Naira with two decimal places.
 * e.g. 99500000 → "₦99,500,000.00"
 */
export function formatNaira(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(amount)
    .replace("NGN", "₦")
    .replace(/\s/g, "");
}

/**
 * Returns the integer and decimal parts separately for large display amounts.
 * e.g. 99500000 → { integer: "₦99,500,000", decimal: ".00" }
 */
export function splitNaira(amount: number): { integer: string; decimal: string } {
  const full = formatNaira(amount);
  const dotIndex = full.lastIndexOf(".");
  return {
    integer: full.slice(0, dotIndex),
    decimal: full.slice(dotIndex),
  };
}
