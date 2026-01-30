/**
 * Forge Storage API utilities
 * @packageDocumentation
 */

import { storage } from '@forge/api';
import type { Result } from '@jira-starter/types';

/**
 * Gets a value from Forge storage
 * @template T - The type of the stored value
 * @param key - The storage key
 * @returns Result with the stored value or error
 *
 * @example
 * ```ts
 * const result = await getFromStorage<UserSettings>('user-settings');
 * if (result.success) {
 *   console.log('Settings:', result.data);
 * } else {
 *   console.error('Error:', result.error);
 * }
 * ```
 */
export async function getFromStorage<T>(key: string): Promise<Result<T | null>> {
  try {
    const value = await storage.get(key);
    return { success: true, data: value as T | null };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

/**
 * Sets a value in Forge storage
 * @param key - The storage key
 * @param value - The value to store (must be JSON-serializable)
 * @returns Result indicating success or failure
 *
 * @example
 * ```ts
 * const result = await setInStorage('user-settings', { theme: 'dark' });
 * if (result.success) {
 *   console.log('Settings saved');
 * } else {
 *   console.error('Failed to save:', result.error);
 * }
 * ```
 */
export async function setInStorage<T = unknown>(key: string, value: T): Promise<Result<void>> {
  try {
    await storage.set(key, value as any);
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

/**
 * Deletes a value from Forge storage
 * @param key - The storage key
 * @returns Result indicating success or failure
 *
 * @example
 * ```ts
 * const result = await deleteFromStorage('user-settings');
 * if (result.success) {
 *   console.log('Settings deleted');
 * }
 * ```
 */
export async function deleteFromStorage(key: string): Promise<Result<void>> {
  try {
    await storage.delete(key);
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

/**
 * Gets or sets a value in Forge storage
 * If the key doesn't exist, sets it to the default value
 *
 * @template T - The type of the value
 * @param key - The storage key
 * @param defaultValue - Default value to set if key doesn't exist
 * @returns Result with the value
 *
 * @example
 * ```ts
 * const result = await getOrSetStorage('counter', 0);
 * if (result.success) {
 *   console.log('Counter:', result.data);
 * }
 * ```
 */
export async function getOrSetStorage<T>(
  key: string,
  defaultValue: T
): Promise<Result<T>> {
  const getResult = await getFromStorage<T>(key);

  if (!getResult.success) {
    return getResult;
  }

  if (getResult.data === null) {
    const setResult = await setInStorage(key, defaultValue);
    if (!setResult.success) {
      return setResult as Result<T>;
    }
    return { success: true, data: defaultValue };
  }

  return { success: true, data: getResult.data };
}

/**
 * Lists all keys matching a prefix
 * @param prefix - Key prefix to search for
 * @returns Result with array of keys
 *
 * @example
 * ```ts
 * const result = await listKeys('user:');
 * if (result.success) {
 *   console.log('User keys:', result.data);
 * }
 * ```
 */
export async function listKeys(prefix?: string): Promise<Result<string[]>> {
  try {
    const result = await storage.query().getMany();
    let keys = result.results.map((item: any) => item.key as string);

    // Filter by prefix if provided
    if (prefix) {
      keys = keys.filter((key) => key.startsWith(prefix));
    }

    return { success: true, data: keys };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

/**
 * Clears all storage entries matching a prefix
 * @param prefix - Key prefix to clear (required for safety)
 * @returns Result with number of deleted entries
 *
 * @example
 * ```ts
 * const result = await clearStorage('cache:');
 * if (result.success) {
 *   console.log(`Deleted ${result.data} cache entries`);
 * }
 * ```
 */
export async function clearStorage(prefix: string): Promise<Result<number>> {
  try {
    const keysResult = await listKeys(prefix);
    if (!keysResult.success) {
      return keysResult as Result<number>;
    }

    let deletedCount = 0;
    for (const key of keysResult.data) {
      const deleteResult = await deleteFromStorage(key);
      if (deleteResult.success) {
        deletedCount++;
      }
    }

    return { success: true, data: deletedCount };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}
