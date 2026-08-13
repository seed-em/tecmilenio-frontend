/**
 * Formats a number as MXN (Mexican Peso) currency string.
 * Example: 1234.56 → "$1,234.56"
 */
export const formatMXN = (value: number): string => {
  return `$${value.toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};
