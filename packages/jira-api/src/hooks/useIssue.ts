/**
 * React hooks for JIRA issues
 * @packageDocumentation
 */

import { useQuery, useMutation, useQueryClient, type UseQueryOptions } from '@tanstack/react-query';
import { getIssue, updateIssue, searchIssues, createIssue, deleteIssue } from '../client/issues';
import type { JiraIssue, JiraSearchResults, Result } from '@jira-starter/types';

/**
 * Hook for fetching a JIRA issue
 * @param issueIdOrKey - The issue ID or key
 * @param options - React Query options
 * @returns Query result with issue data
 *
 * @example
 * ```tsx
 * function IssuePanel({ issueKey }: { issueKey: string }) {
 *   const { data, isLoading, error } = useIssue(issueKey);
 *
 *   if (isLoading) return <Spinner />;
 *   if (error) return <Error message={error.message} />;
 *   if (!data?.success) return <Error message="Failed to load issue" />;
 *
 *   return <div>{data.data.fields.summary}</div>;
 * }
 * ```
 */
export function useIssue(
  issueIdOrKey: string,
  options?: Omit<UseQueryOptions<Result<JiraIssue>>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: ['issue', issueIdOrKey],
    queryFn: () => getIssue(issueIdOrKey),
    enabled: !!issueIdOrKey,
    staleTime: 30000, // 30 seconds
    ...options,
  });
}

/**
 * Hook for searching JIRA issues
 * @param jql - JQL query string
 * @param options - Query options
 * @returns Query result with search results
 *
 * @example
 * ```tsx
 * function IssueList() {
 *   const { data } = useIssues('project = PROJ AND status = Open');
 *
 *   if (!data?.success) return null;
 *
 *   return (
 *     <div>
 *       {data.data.issues.map(issue => (
 *         <IssueCard key={issue.id} issue={issue} />
 *       ))}
 *     </div>
 *   );
 * }
 * ```
 */
export function useIssues(
  jql: string,
  options?: {
    maxResults?: number;
    startAt?: number;
  } & Omit<UseQueryOptions<Result<JiraSearchResults>>, 'queryKey' | 'queryFn'>
) {
  const { maxResults, startAt, ...queryOptions } = options ?? {};

  return useQuery({
    queryKey: ['issues', jql, { maxResults, startAt }],
    queryFn: () => searchIssues(jql, { maxResults, startAt }),
    enabled: !!jql,
    staleTime: 30000,
    ...queryOptions,
  });
}

/**
 * Hook for updating a JIRA issue
 * @param issueIdOrKey - The issue ID or key
 * @returns Mutation for updating the issue
 *
 * @example
 * ```tsx
 * function UpdateIssueForm({ issueKey }: { issueKey: string }) {
 *   const updateMutation = useUpdateIssue(issueKey);
 *
 *   const handleSubmit = (fields: Partial<JiraIssue['fields']>) => {
 *     updateMutation.mutate(fields, {
 *       onSuccess: () => console.log('Issue updated'),
 *       onError: (error) => console.error('Failed:', error)
 *     });
 *   };
 *
 *   return <form onSubmit={handleSubmit}>...</form>;
 * }
 * ```
 */
export function useUpdateIssue(issueIdOrKey: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (fields: Partial<JiraIssue['fields']>) => updateIssue(issueIdOrKey, fields),
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['issue', issueIdOrKey] });
      queryClient.invalidateQueries({ queryKey: ['issues'] });
    },
  });
}

/**
 * Hook for creating a JIRA issue
 * @returns Mutation for creating an issue
 *
 * @example
 * ```tsx
 * function CreateIssueForm() {
 *   const createMutation = useCreateIssue();
 *
 *   const handleSubmit = () => {
 *     createMutation.mutate({
 *       projectKey: 'PROJ',
 *       fields: {
 *         summary: 'New issue',
 *         issuetype: { id: '10001' }
 *       }
 *     });
 *   };
 *
 *   return <button onClick={handleSubmit}>Create</button>;
 * }
 * ```
 */
export function useCreateIssue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      projectKey,
      fields,
    }: {
      projectKey: string;
      fields: Partial<JiraIssue['fields']>;
    }) => createIssue(projectKey, fields),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
    },
  });
}

/**
 * Hook for deleting a JIRA issue
 * @param issueIdOrKey - The issue ID or key
 * @returns Mutation for deleting the issue
 *
 * @example
 * ```tsx
 * function DeleteIssueButton({ issueKey }: { issueKey: string }) {
 *   const deleteMutation = useDeleteIssue(issueKey);
 *
 *   return (
 *     <button onClick={() => deleteMutation.mutate()}>
 *       Delete
 *     </button>
 *   );
 * }
 * ```
 */
export function useDeleteIssue(issueIdOrKey: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteIssue(issueIdOrKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issue', issueIdOrKey] });
      queryClient.invalidateQueries({ queryKey: ['issues'] });
    },
  });
}
