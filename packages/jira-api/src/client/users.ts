/**
 * JIRA Users API client
 * @packageDocumentation
 */

import { requestJira } from '@forge/api';
import type { JiraUser, Result } from '@jira-starter/types';

/**
 * Gets a JIRA user by account ID
 * @param accountId - The user's account ID
 * @returns Result with the user or error
 *
 * @example
 * ```ts
 * const result = await getUser('5b10a2844c20165700ede21g');
 * if (result.success) {
 *   console.log('User:', result.data.displayName);
 * }
 * ```
 */
export async function getUser(accountId: string): Promise<Result<JiraUser>> {
  try {
    const response = await requestJira(`/rest/api/3/user?accountId=${accountId}` as any);

    if (!response.ok) {
      return {
        success: false,
        error: new Error(`Failed to fetch user: ${response.status} ${response.statusText}`),
      };
    }

    const data = await response.json();
    return { success: true, data: data as JiraUser };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

/**
 * Gets the current user
 * @returns Result with the current user
 *
 * @example
 * ```ts
 * const result = await getCurrentUser();
 * if (result.success) {
 *   console.log('Current user:', result.data.displayName);
 * }
 * ```
 */
export async function getCurrentUser(): Promise<Result<JiraUser>> {
  try {
    const response = await requestJira('/rest/api/3/myself' as any);

    if (!response.ok) {
      return {
        success: false,
        error: new Error(`Failed to fetch current user: ${response.status} ${response.statusText}`),
      };
    }

    const data = await response.json();
    return { success: true, data: data as JiraUser };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}
