/**
 * React hooks for JIRA users
 * @packageDocumentation
 */

import { useQuery, type UseQueryOptions } from '@tanstack/react-query';
import { getUser, getCurrentUser } from '../client/users';
import type { JiraUser, Result } from '@jira-starter/types';

/**
 * Hook for fetching a JIRA user
 * @param accountId - The user's account ID
 * @param options - React Query options
 * @returns Query result with user data
 *
 * @example
 * ```tsx
 * function UserAvatar({ accountId }: { accountId: string }) {
 *   const { data } = useUser(accountId);
 *
 *   if (!data?.success) return null;
 *
 *   return (
 *     <img
 *       src={data.data.avatarUrls?.['48x48']}
 *       alt={data.data.displayName}
 *     />
 *   );
 * }
 * ```
 */
export function useUser(
  accountId: string,
  options?: Omit<UseQueryOptions<Result<JiraUser>>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: ['user', accountId],
    queryFn: () => getUser(accountId),
    enabled: !!accountId,
    staleTime: 10 * 60 * 1000, // 10 minutes (users change rarely)
    ...options,
  });
}

/**
 * Hook for fetching the current user
 * @param options - React Query options
 * @returns Query result with current user data
 *
 * @example
 * ```tsx
 * function UserProfile() {
 *   const { data } = useCurrentUser();
 *
 *   if (!data?.success) return null;
 *
 *   return <div>Welcome, {data.data.displayName}!</div>;
 * }
 * ```
 */
export function useCurrentUser(
  options?: Omit<UseQueryOptions<Result<JiraUser>>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: getCurrentUser,
    staleTime: 10 * 60 * 1000,
    ...options,
  });
}
