/**
 * Formatting utilities
 * @packageDocumentation
 */

/**
 * Truncates a string to a maximum length
 * @param str - The string to truncate
 * @param maxLength - Maximum length (including ellipsis)
 * @param ellipsis - Ellipsis string (default: '...')
 * @returns Truncated string
 *
 * @example
 * ```ts
 * truncate('Hello World', 8); // 'Hello...'
 * truncate('Short', 10); // 'Short'
 * truncate('Hello World', 8, '…'); // 'Hello W…'
 * ```
 */
export function truncate(str: string, maxLength: number, ellipsis = '...'): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - ellipsis.length) + ellipsis;
}

/**
 * Capitalizes the first letter of a string
 * @param str - The string to capitalize
 * @returns Capitalized string
 *
 * @example
 * ```ts
 * capitalize('hello'); // 'Hello'
 * capitalize('HELLO'); // 'HELLO'
 * capitalize(''); // ''
 * ```
 */
export function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Formats a number as currency
 * @param amount - The amount to format
 * @param currency - Currency code (default: 'USD')
 * @param locale - Locale (default: 'en-US')
 * @returns Formatted currency string
 *
 * @example
 * ```ts
 * formatCurrency(1234.56); // '$1,234.56'
 * formatCurrency(1234.56, 'EUR', 'de-DE'); // '1.234,56 €'
 * formatCurrency(0); // '$0.00'
 * ```
 */
export function formatCurrency(
  amount: number,
  currency = 'USD',
  locale = 'en-US'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Formats a date as a relative time string
 * @param date - The date to format
 * @param locale - Locale (default: 'en-US')
 * @returns Relative time string
 *
 * @example
 * ```ts
 * const now = new Date();
 * const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
 * formatRelativeTime(yesterday); // '1 day ago'
 * formatRelativeTime(new Date(now.getTime() + 60 * 60 * 1000)); // 'in 1 hour'
 * ```
 */
export function formatRelativeTime(date: Date, locale = 'en-US'): string {
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffSec = Math.round(diffMs / 1000);
  const diffMin = Math.round(diffSec / 60);
  const diffHour = Math.round(diffMin / 60);
  const diffDay = Math.round(diffHour / 24);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  if (Math.abs(diffSec) < 60) {
    return rtf.format(diffSec, 'second');
  } else if (Math.abs(diffMin) < 60) {
    return rtf.format(diffMin, 'minute');
  } else if (Math.abs(diffHour) < 24) {
    return rtf.format(diffHour, 'hour');
  } else {
    return rtf.format(diffDay, 'day');
  }
}

/**
 * Converts a string to a URL-friendly slug
 * @param str - The string to convert
 * @returns URL-friendly slug
 *
 * @example
 * ```ts
 * slugify('Hello World'); // 'hello-world'
 * slugify('Hello   World!!!'); // 'hello-world'
 * slugify('Café & Bar'); // 'cafe-bar'
 * ```
 */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Pluralizes a word based on count
 * @param count - The count
 * @param singular - Singular form
 * @param plural - Plural form (optional, defaults to singular + 's')
 * @returns Pluralized string with count
 *
 * @example
 * ```ts
 * pluralize(1, 'item'); // '1 item'
 * pluralize(5, 'item'); // '5 items'
 * pluralize(2, 'person', 'people'); // '2 people'
 * pluralize(0, 'item'); // '0 items'
 * ```
 */
export function pluralize(count: number, singular: string, plural?: string): string {
  const word = count === 1 ? singular : plural ?? `${singular}s`;
  return `${count} ${word}`;
}
