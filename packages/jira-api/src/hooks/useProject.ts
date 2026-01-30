/**
 * React hooks for JIRA projects
 * @packageDocumentation
 */

import { useQuery, type UseQueryOptions } from '@tanstack/react-query';
import { getProject, getProjects } from '../client/projects';
import type { JiraProject, Result } from '@jira-starter/types';

/**
 * Hook for fetching a JIRA project
 * @param projectIdOrKey - The project ID or key
 * @param options - React Query options
 * @returns Query result with project data
 *
 * @example
 * ```tsx
 * function ProjectInfo({ projectKey }: { projectKey: string }) {
 *   const { data, isLoading } = useProject(projectKey);
 *
 *   if (isLoading) return <Spinner />;
 *   if (!data?.success) return <Error />;
 *
 *   return <div>{data.data.name}</div>;
 * }
 * ```
 */
export function useProject(
  projectIdOrKey: string,
  options?: Omit<UseQueryOptions<Result<JiraProject>>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: ['project', projectIdOrKey],
    queryFn: () => getProject(projectIdOrKey),
    enabled: !!projectIdOrKey,
    staleTime: 5 * 60 * 1000, // 5 minutes (projects change less frequently)
    ...options,
  });
}

/**
 * Hook for fetching all JIRA projects
 * @param options - React Query options
 * @returns Query result with projects array
 *
 * @example
 * ```tsx
 * function ProjectList() {
 *   const { data } = useProjects();
 *
 *   if (!data?.success) return null;
 *
 *   return (
 *     <ul>
 *       {data.data.map(project => (
 *         <li key={project.id}>{project.name}</li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 */
export function useProjects(
  options?: Omit<UseQueryOptions<Result<JiraProject[]>>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}
