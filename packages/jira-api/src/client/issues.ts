/**
 * JIRA Issues API client
 * @packageDocumentation
 */

import { requestJira } from '@forge/api';
import type { JiraIssue, JiraSearchResults, Result } from '@jira-starter/types';

/**
 * Gets a JIRA issue by ID or key
 * @param issueIdOrKey - The issue ID or key (e.g., 'PROJ-123')
 * @returns Result with the issue or error
 *
 * @example
 * ```ts
 * const result = await getIssue('PROJ-123');
 * if (result.success) {
 *   console.log('Issue:', result.data.fields.summary);
 * } else {
 *   console.error('Error:', result.error.message);
 * }
 * ```
 */
export async function getIssue(issueIdOrKey: string): Promise<Result<JiraIssue>> {
  try {
    const response = await requestJira(`/rest/api/3/issue/${issueIdOrKey}` as any);

    if (!response.ok) {
      return {
        success: false,
        error: new Error(`Failed to fetch issue: ${response.status} ${response.statusText}`),
      };
    }

    const data = await response.json();
    return { success: true, data: data as JiraIssue };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

/**
 * Updates a JIRA issue
 * @param issueIdOrKey - The issue ID or key
 * @param fields - Fields to update
 * @returns Result indicating success or failure
 *
 * @example
 * ```ts
 * const result = await updateIssue('PROJ-123', {
 *   summary: 'Updated summary',
 *   description: 'Updated description'
 * });
 *
 * if (result.success) {
 *   console.log('Issue updated');
 * }
 * ```
 */
export async function updateIssue(
  issueIdOrKey: string,
  fields: Partial<JiraIssue['fields']>
): Promise<Result<void>> {
  try {
    const response = await requestJira(`/rest/api/3/issue/${issueIdOrKey}` as any, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fields }),
    });

    if (!response.ok) {
      return {
        success: false,
        error: new Error(`Failed to update issue: ${response.status} ${response.statusText}`),
      };
    }

    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

/**
 * Searches for JIRA issues using JQL
 * @param jql - JQL query string
 * @param options - Search options
 * @returns Result with search results
 *
 * @example
 * ```ts
 * const result = await searchIssues('project = PROJ AND status = Open', {
 *   maxResults: 50,
 *   startAt: 0
 * });
 *
 * if (result.success) {
 *   console.log(`Found ${result.data.total} issues`);
 *   result.data.issues.forEach(issue => console.log(issue.key));
 * }
 * ```
 */
export async function searchIssues(
  jql: string,
  options?: { maxResults?: number; startAt?: number }
): Promise<Result<JiraSearchResults>> {
  try {
    const params = new URLSearchParams({
      jql,
      maxResults: String(options?.maxResults ?? 50),
      startAt: String(options?.startAt ?? 0),
    });

    const response = await requestJira(`/rest/api/3/search?${params}` as any);

    if (!response.ok) {
      return {
        success: false,
        error: new Error(`Failed to search issues: ${response.status} ${response.statusText}`),
      };
    }

    const data = await response.json();
    return { success: true, data: data as JiraSearchResults };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

/**
 * Creates a new JIRA issue
 * @param projectKey - Project key
 * @param fields - Issue fields
 * @returns Result with created issue
 *
 * @example
 * ```ts
 * const result = await createIssue('PROJ', {
 *   summary: 'New bug',
 *   issuetype: { id: '10001' },
 *   description: 'Bug description'
 * });
 *
 * if (result.success) {
 *   console.log('Created issue:', result.data.key);
 * }
 * ```
 */
export async function createIssue(
  projectKey: string,
  fields: Partial<JiraIssue['fields']>
): Promise<Result<JiraIssue>> {
  try {
    const response = await requestJira('/rest/api/3/issue' as any, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fields: {
          ...fields,
          project: { key: projectKey },
        },
      }),
    });

    if (!response.ok) {
      return {
        success: false,
        error: new Error(`Failed to create issue: ${response.status} ${response.statusText}`),
      };
    }

    const data = await response.json();
    return { success: true, data: data as JiraIssue };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

/**
 * Deletes a JIRA issue
 * @param issueIdOrKey - The issue ID or key
 * @returns Result indicating success or failure
 *
 * @example
 * ```ts
 * const result = await deleteIssue('PROJ-123');
 * if (result.success) {
 *   console.log('Issue deleted');
 * }
 * ```
 */
export async function deleteIssue(issueIdOrKey: string): Promise<Result<void>> {
  try {
    const response = await requestJira(`/rest/api/3/issue/${issueIdOrKey}` as any, {
      method: 'DELETE',
    });

    if (!response.ok) {
      return {
        success: false,
        error: new Error(`Failed to delete issue: ${response.status} ${response.statusText}`),
      };
    }

    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}
