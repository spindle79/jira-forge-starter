/**
 * Forge context utilities
 * @packageDocumentation
 */

import type { ForgeContext } from '@jira-starter/types';

/**
 * Validates Forge context
 * @param context - The context to validate
 * @returns True if valid, false otherwise
 *
 * @example
 * ```ts
 * function resolver(payload: unknown, context: Partial<ForgeContext>) {
 *   if (!isValidContext(context)) {
 *     throw new Error('Invalid context');
 *   }
 *   // context is now typed as ForgeContext
 *   console.log('User:', context.accountId);
 * }
 * ```
 */
export function isValidContext(context: Partial<ForgeContext>): context is ForgeContext {
  return !!(
    context.accountId &&
    context.cloudId &&
    context.locale &&
    context.timezone
  );
}

/**
 * Gets user ID from context
 * @param context - The Forge context
 * @returns User account ID
 *
 * @example
 * ```ts
 * const userId = getUserId(context);
 * console.log('Current user:', userId);
 * ```
 */
export function getUserId(context: ForgeContext): string {
  return context.accountId;
}

/**
 * Gets cloud ID from context
 * @param context - The Forge context
 * @returns Cloud ID
 *
 * @example
 * ```ts
 * const cloudId = getCloudId(context);
 * console.log('Cloud ID:', cloudId);
 * ```
 */
export function getCloudId(context: ForgeContext): string {
  return context.cloudId;
}

/**
 * Gets locale from context
 * @param context - The Forge context
 * @returns Locale string
 *
 * @example
 * ```ts
 * const locale = getLocale(context);
 * console.log('User locale:', locale); // e.g., 'en-US'
 * ```
 */
export function getLocale(context: ForgeContext): string {
  return context.locale;
}

/**
 * Gets timezone from context
 * @param context - The Forge context
 * @returns Timezone string
 *
 * @example
 * ```ts
 * const timezone = getTimezone(context);
 * console.log('User timezone:', timezone); // e.g., 'America/New_York'
 * ```
 */
export function getTimezone(context: ForgeContext): string {
  return context.timezone;
}

/**
 * Creates a scoped storage key for a user
 * @param context - The Forge context
 * @param key - The base key
 * @returns Scoped storage key
 *
 * @example
 * ```ts
 * const key = getUserScopedKey(context, 'settings');
 * // Returns: 'user:5b10a2844c20165700ede21g:settings'
 * await storage.set(key, userSettings);
 * ```
 */
export function getUserScopedKey(context: ForgeContext, key: string): string {
  return `user:${context.accountId}:${key}`;
}

/**
 * Creates a scoped storage key for a cloud instance
 * @param context - The Forge context
 * @param key - The base key
 * @returns Scoped storage key
 *
 * @example
 * ```ts
 * const key = getCloudScopedKey(context, 'config');
 * // Returns: 'cloud:abc123:config'
 * await storage.set(key, cloudConfig);
 * ```
 */
export function getCloudScopedKey(context: ForgeContext, key: string): string {
  return `cloud:${context.cloudId}:${key}`;
}
