import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to merge Tailwind CSS classes
 * Combines clsx and tailwind-merge for optimal className handling
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Safe parseInt with NaN validation
 * Returns defaultValue if parsing fails or result is NaN
 *
 * @param value - Value to parse (string, number, or undefined)
 * @param defaultValue - Default value if parsing fails (default: 0)
 * @param radix - Radix for parseInt (default: 10)
 * @returns Parsed integer or defaultValue
 *
 * @example
 * safeParseInt('42') // 42
 * safeParseInt('invalid') // 0
 * safeParseInt(undefined, 10) // 10
 * safeParseInt('ff', 0, 16) // 255
 */
export function safeParseInt(
  value: string | number | undefined | null,
  defaultValue: number = 0,
  radix: number = 10
): number {
  if (value === undefined || value === null || value === '') {
    return defaultValue;
  }

  if (typeof value === 'number') {
    return Number.isNaN(value) ? defaultValue : Math.floor(value);
  }

  const parsed = parseInt(value, radix);
  return Number.isNaN(parsed) ? defaultValue : parsed;
}

/**
 * Safe parseFloat with NaN validation
 * Returns defaultValue if parsing fails or result is NaN
 *
 * @param value - Value to parse
 * @param defaultValue - Default value if parsing fails (default: 0)
 * @returns Parsed float or defaultValue
 */
export function safeParseFloat(
  value: string | number | undefined | null,
  defaultValue: number = 0
): number {
  if (value === undefined || value === null || value === '') {
    return defaultValue;
  }

  if (typeof value === 'number') {
    return Number.isNaN(value) ? defaultValue : value;
  }

  const parsed = parseFloat(value);
  return Number.isNaN(parsed) ? defaultValue : parsed;
}

/**
 * Safely parse JSON with error handling
 * Returns defaultValue if parsing fails
 *
 * @param json - JSON string to parse
 * @param defaultValue - Default value if parsing fails
 * @returns Parsed object or defaultValue
 */
export function safeJsonParse<T>(json: string | null | undefined, defaultValue: T): T {
  if (!json) {
    return defaultValue;
  }

  try {
    return JSON.parse(json) as T;
  } catch {
    return defaultValue;
  }
}
