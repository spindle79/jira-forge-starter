/**
 * JIRA Projects API client
 * @packageDocumentation
 */

import { requestJira } from '@forge/api';
import type { JiraProject, Result } from '@jira-starter/types';

/**
 * Gets a JIRA project by ID or key
 * @param projectIdOrKey - The project ID or key
 * @returns Result with the project or error
 *
 * @example
 * ```ts
 * const result = await getProject('PROJ');
 * if (result.success) {
 *   console.log('Project:', result.data.name);
 * }
 * ```
 */
export async function getProject(projectIdOrKey: string): Promise<Result<JiraProject>> {
  try {
    const response = await requestJira(`/rest/api/3/project/${projectIdOrKey}` as any);

    if (!response.ok) {
      return {
        success: false,
        error: new Error(`Failed to fetch project: ${response.status} ${response.statusText}`),
      };
    }

    const data = await response.json();
    return { success: true, data: data as JiraProject };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

/**
 * Gets all JIRA projects
 * @returns Result with array of projects
 *
 * @example
 * ```ts
 * const result = await getProjects();
 * if (result.success) {
 *   result.data.forEach(project => console.log(project.key));
 * }
 * ```
 */
export async function getProjects(): Promise<Result<JiraProject[]>> {
  try {
    const response = await requestJira('/rest/api/3/project' as any);

    if (!response.ok) {
      return {
        success: false,
        error: new Error(`Failed to fetch projects: ${response.status} ${response.statusText}`),
      };
    }

    const data = await response.json();
    return { success: true, data: data as JiraProject[] };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}
