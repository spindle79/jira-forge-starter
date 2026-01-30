/**
 * Validation utilities
 * @packageDocumentation
 */

/**
 * Checks if a value is a valid email address
 * @param value - The value to validate
 * @returns True if valid email, false otherwise
 *
 * @example
 * ```ts
 * isValidEmail('user@example.com'); // true
 * isValidEmail('invalid'); // false
 * isValidEmail(''); // false
 * ```
 */
export function isValidEmail(value: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
}

/**
 * Checks if a value is a valid URL
 * @param value - The value to validate
 * @returns True if valid URL, false otherwise
 *
 * @example
 * ```ts
 * isValidUrl('https://example.com'); // true
 * isValidUrl('http://localhost:3000'); // true
 * isValidUrl('not a url'); // false
 * isValidUrl(''); // false
 * ```
 */
export function isValidUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Checks if a value is defined (not null or undefined)
 * @param value - The value to check
 * @returns True if defined, false otherwise
 *
 * @example
 * ```ts
 * isDefined('hello'); // true
 * isDefined(0); // true
 * isDefined(null); // false
 * isDefined(undefined); // false
 * ```
 */
export function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

/**
 * Checks if a value is empty
 * @param value - The value to check
 * @returns True if empty, false otherwise
 *
 * @example
 * ```ts
 * isEmpty(''); // true
 * isEmpty('  '); // true (whitespace only)
 * isEmpty(null); // true
 * isEmpty(undefined); // true
 * isEmpty([]); // true
 * isEmpty({}); // true
 * isEmpty('hello'); // false
 * isEmpty([1, 2]); // false
 * isEmpty({ a: 1 }); // false
 * ```
 */
export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

/**
 * Checks if a string is a valid JIRA issue key
 * @param value - The value to validate
 * @returns True if valid JIRA issue key, false otherwise
 *
 * @example
 * ```ts
 * isValidJiraKey('PROJ-123'); // true
 * isValidJiraKey('ABC-1'); // true
 * isValidJiraKey('invalid'); // false
 * isValidJiraKey('PROJ_123'); // false
 * isValidJiraKey(''); // false
 * ```
 */
export function isValidJiraKey(value: string): boolean {
  const jiraKeyRegex = /^[A-Z][A-Z0-9]+-\d+$/;
  return jiraKeyRegex.test(value);
}
