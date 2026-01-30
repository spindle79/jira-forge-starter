# Workflow: Creating JIRA API Client

Step-by-step guide for adding new JIRA API endpoints to the `@jira-starter/jira-api` package with type-safe clients and React hooks.

## Prerequisites

- Understanding of JIRA REST API v3
- Familiarity with Result<T> pattern
- Knowledge of TanStack Query (React Query)

## JIRA API Resources

- [JIRA REST API v3 Documentation](https://developer.atlassian.com/cloud/jira/platform/rest/v3/)
- [JIRA API Explorer](https://developer.atlassian.com/console/jira-cloud/)

## Step 1: Identify API Endpoint

### Find Endpoint Documentation

Visit [JIRA REST API docs](https://developer.atlassian.com/cloud/jira/platform/rest/v3/) and locate endpoint:

**Example**: Get issue comments
- **Endpoint**: `GET /rest/api/3/issue/{issueIdOrKey}/comment`
- **Permissions**: `read:jira-work`
- **Response**: Paginated list of comments

### Define Types

Check if types exist in `@jira-starter/types`. If not, add them:

```typescript
// packages/types/src/jira.ts

/**
 * JIRA comment
 */
export interface JiraComment {
  /** Comment ID */
  id: string;

  /** Comment author */
  author: JiraUser;

  /** Comment body (Atlassian Document Format) */
  body: JiraAdfDocument;

  /** Creation timestamp */
  created: string;

  /** Last update timestamp */
  updated: string;

  /** Update author */
  updateAuthor?: JiraUser;
}

/**
 * Paginated comments response
 */
export interface JiraCommentsResponse {
  /** Comments array */
  comments: JiraComment[];

  /** Maximum results per page */
  maxResults: number;

  /** Starting index */
  startAt: number;

  /** Total comment count */
  total: number;
}
```

## Step 2: Create Client Function

### File Organization

Client functions are organized by resource:

```
packages/jira-api/src/client/
├── issues.ts         # Issue operations
├── projects.ts       # Project operations
├── users.ts          # User operations
├── comments.ts       # Comment operations (NEW)
└── index.ts          # Exports
```

### Create Client File

```typescript
// packages/jira-api/src/client/comments.ts
import { requestJira } from '@forge/api';
import type { Result } from '@jira-starter/types';
import type { JiraComment, JiraCommentsResponse } from '@jira-starter/types';

/**
 * Get comments for an issue
 *
 * Fetches all comments for the specified JIRA issue with pagination support.
 *
 * @param issueIdOrKey - Issue ID or key (e.g., 'PROJ-123')
 * @param options - Optional pagination parameters
 * @param options.startAt - Starting index (default: 0)
 * @param options.maxResults - Maximum results per page (default: 50)
 * @returns Result containing comments response or error
 *
 * @example
 * ```typescript
 * const result = await getIssueComments('PROJ-123');
 * if (result.success) {
 *   console.log('Comments:', result.data.comments);
 * } else {
 *   console.error('Error:', result.error.message);
 * }
 * ```
 *
 * @see https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issue-comments/#api-rest-api-3-issue-issueidorkey-comment-get
 */
export async function getIssueComments(
  issueIdOrKey: string,
  options?: {
    startAt?: number;
    maxResults?: number;
  }
): Promise<Result<JiraCommentsResponse>> {
  try {
    const params = new URLSearchParams();
    if (options?.startAt !== undefined) {
      params.set('startAt', options.startAt.toString());
    }
    if (options?.maxResults !== undefined) {
      params.set('maxResults', options.maxResults.toString());
    }

    const queryString = params.toString();
    const url = `/rest/api/3/issue/${issueIdOrKey}/comment${
      queryString ? `?${queryString}` : ''
    }`;

    const response = await requestJira(url);

    if (!response.ok) {
      return {
        success: false,
        error: new Error(`Failed to fetch comments: ${response.status} ${response.statusText}`),
      };
    }

    const data = (await response.json()) as JiraCommentsResponse;

    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error : new Error('Unknown error'),
    };
  }
}

/**
 * Add comment to issue
 *
 * Creates a new comment on the specified JIRA issue.
 *
 * @param issueIdOrKey - Issue ID or key
 * @param body - Comment body (Atlassian Document Format)
 * @returns Result containing created comment or error
 *
 * @example
 * ```typescript
 * const result = await addIssueComment('PROJ-123', {
 *   type: 'doc',
 *   version: 1,
 *   content: [
 *     {
 *       type: 'paragraph',
 *       content: [{ type: 'text', text: 'This is a comment' }],
 *     },
 *   ],
 * });
 * ```
 *
 * @see https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issue-comments/#api-rest-api-3-issue-issueidorkey-comment-post
 */
export async function addIssueComment(
  issueIdOrKey: string,
  body: JiraAdfDocument
): Promise<Result<JiraComment>> {
  try {
    const response = await requestJira(`/rest/api/3/issue/${issueIdOrKey}/comment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ body }),
    });

    if (!response.ok) {
      return {
        success: false,
        error: new Error(`Failed to add comment: ${response.status} ${response.statusText}`),
      };
    }

    const data = (await response.json()) as JiraComment;

    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error : new Error('Unknown error'),
    };
  }
}
```

### Export from Client Index

```typescript
// packages/jira-api/src/client/index.ts

// ... existing exports

// Comments
export { getIssueComments, addIssueComment } from './comments';
```

## Step 3: Write Client Tests

```typescript
// packages/jira-api/tests/client/comments.test.ts
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { requestJira } from '@forge/api';
import { getIssueComments, addIssueComment } from '../../src/client/comments';

vi.mock('@forge/api', () => ({
  requestJira: vi.fn(),
}));

describe('Comments Client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getIssueComments', () => {
    it('should fetch comments successfully', async () => {
      const mockResponse = {
        comments: [
          {
            id: '10000',
            author: { accountId: 'user1', displayName: 'John' },
            body: { type: 'doc', version: 1, content: [] },
            created: '2024-01-01T00:00:00Z',
            updated: '2024-01-01T00:00:00Z',
          },
        ],
        maxResults: 50,
        startAt: 0,
        total: 1,
      };

      vi.mocked(requestJira).mockResolvedValue({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => mockResponse,
      } as any);

      const result = await getIssueComments('PROJ-123');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.comments).toHaveLength(1);
        expect(result.data.total).toBe(1);
      }

      expect(requestJira).toHaveBeenCalledWith('/rest/api/3/issue/PROJ-123/comment');
    });

    it('should handle pagination parameters', async () => {
      vi.mocked(requestJira).mockResolvedValue({
        ok: true,
        json: async () => ({ comments: [], maxResults: 10, startAt: 20, total: 50 }),
      } as any);

      await getIssueComments('PROJ-123', { startAt: 20, maxResults: 10 });

      expect(requestJira).toHaveBeenCalledWith(
        '/rest/api/3/issue/PROJ-123/comment?startAt=20&maxResults=10'
      );
    });

    it('should handle fetch errors', async () => {
      vi.mocked(requestJira).mockResolvedValue({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      } as any);

      const result = await getIssueComments('INVALID');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('404');
      }
    });

    it('should handle network errors', async () => {
      vi.mocked(requestJira).mockRejectedValue(new Error('Network error'));

      const result = await getIssueComments('PROJ-123');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toBe('Network error');
      }
    });
  });

  describe('addIssueComment', () => {
    it('should add comment successfully', async () => {
      const mockComment = {
        id: '10001',
        author: { accountId: 'user1', displayName: 'John' },
        body: { type: 'doc', version: 1, content: [] },
        created: '2024-01-01T00:00:00Z',
        updated: '2024-01-01T00:00:00Z',
      };

      vi.mocked(requestJira).mockResolvedValue({
        ok: true,
        status: 201,
        json: async () => mockComment,
      } as any);

      const body = {
        type: 'doc' as const,
        version: 1,
        content: [
          {
            type: 'paragraph' as const,
            content: [{ type: 'text' as const, text: 'Test comment' }],
          },
        ],
      };

      const result = await addIssueComment('PROJ-123', body);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.id).toBe('10001');
      }

      expect(requestJira).toHaveBeenCalledWith(
        '/rest/api/3/issue/PROJ-123/comment',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })
      );
    });
  });
});
```

## Step 4: Create React Hooks

```typescript
// packages/jira-api/src/hooks/useComments.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getIssueComments, addIssueComment } from '../client/comments';
import type { JiraAdfDocument } from '@jira-starter/types';

/**
 * Hook to fetch issue comments
 *
 * @param issueIdOrKey - Issue ID or key
 * @param options - Query options
 * @returns TanStack Query result
 *
 * @example
 * ```tsx
 * function CommentsPanel({ issueKey }: { issueKey: string }) {
 *   const { data, isLoading, error } = useIssueComments(issueKey);
 *
 *   if (isLoading) return <Spinner />;
 *   if (!data?.success) return <div>Error loading comments</div>;
 *
 *   return (
 *     <div>
 *       {data.data.comments.map((comment) => (
 *         <Comment key={comment.id} comment={comment} />
 *       ))}
 *     </div>
 *   );
 * }
 * ```
 */
export function useIssueComments(
  issueIdOrKey: string,
  options?: {
    startAt?: number;
    maxResults?: number;
    enabled?: boolean;
  }
) {
  return useQuery({
    queryKey: ['issue', issueIdOrKey, 'comments', options?.startAt, options?.maxResults],
    queryFn: () =>
      getIssueComments(issueIdOrKey, {
        startAt: options?.startAt,
        maxResults: options?.maxResults,
      }),
    enabled: options?.enabled !== false && !!issueIdOrKey,
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Hook to add comment to issue
 *
 * @returns Mutation object
 *
 * @example
 * ```tsx
 * function AddCommentForm({ issueKey }: { issueKey: string }) {
 *   const { mutate, isPending } = useAddIssueComment();
 *
 *   const handleSubmit = () => {
 *     mutate({
 *       issueKey,
 *       body: {
 *         type: 'doc',
 *         version: 1,
 *         content: [
 *           {
 *             type: 'paragraph',
 *             content: [{ type: 'text', text: commentText }],
 *           },
 *         ],
 *       },
 *     });
 *   };
 *
 *   return (
 *     <form onSubmit={handleSubmit}>
 *       <textarea />
 *       <button disabled={isPending}>Add Comment</button>
 *     </form>
 *   );
 * }
 * ```
 */
export function useAddIssueComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: { issueKey: string; body: JiraAdfDocument }) =>
      addIssueComment(params.issueKey, params.body),
    onSuccess: (result, variables) => {
      if (result.success) {
        // Invalidate comments query to refetch
        queryClient.invalidateQueries({
          queryKey: ['issue', variables.issueKey, 'comments'],
        });
      }
    },
  });
}
```

### Export from Hooks Index

```typescript
// packages/jira-api/src/hooks/index.ts

// ... existing exports

// Comments hooks
export { useIssueComments, useAddIssueComment } from './useComments';
```

## Step 5: Write Hook Tests

```typescript
// packages/jira-api/tests/hooks/useComments.test.ts
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useIssueComments, useAddIssueComment } from '../../src/hooks/useComments';
import * as commentsClient from '../../src/client/comments';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('useIssueComments', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch comments successfully', async () => {
    const mockResponse = {
      comments: [
        { id: '10000', author: { accountId: 'user1' }, body: { type: 'doc' } },
      ],
      maxResults: 50,
      startAt: 0,
      total: 1,
    };

    vi.spyOn(commentsClient, 'getIssueComments').mockResolvedValue({
      success: true,
      data: mockResponse,
    });

    const { result } = renderHook(() => useIssueComments('PROJ-123'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.success).toBe(true);
    if (result.current.data?.success) {
      expect(result.current.data.data.comments).toHaveLength(1);
    }
  });

  it('should not fetch when issueKey is empty', () => {
    const spy = vi.spyOn(commentsClient, 'getIssueComments');

    const { result } = renderHook(() => useIssueComments(''), {
      wrapper: createWrapper(),
    });

    expect(result.current.isFetching).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });
});

describe('useAddIssueComment', () => {
  it('should add comment successfully', async () => {
    const mockComment = {
      id: '10001',
      author: { accountId: 'user1' },
      body: { type: 'doc', version: 1, content: [] },
    };

    vi.spyOn(commentsClient, 'addIssueComment').mockResolvedValue({
      success: true,
      data: mockComment,
    });

    const { result } = renderHook(() => useAddIssueComment(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      issueKey: 'PROJ-123',
      body: { type: 'doc', version: 1, content: [] },
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.success).toBe(true);
  });
});
```

## Step 6: Update Package Exports

```typescript
// packages/jira-api/src/index.ts

// Export client functions
export { getIssueComments, addIssueComment } from './client/comments';

// Export hooks
export { useIssueComments, useAddIssueComment } from './hooks/useComments';
```

## Step 7: Update README

```markdown
// packages/jira-api/README.md

### Comments

#### Client Functions

**getIssueComments**

Fetch comments for an issue:

```typescript
import { getIssueComments } from '@jira-starter/jira-api';

const result = await getIssueComments('PROJ-123', {
  startAt: 0,
  maxResults: 50,
});

if (result.success) {
  console.log('Comments:', result.data.comments);
}
```

**addIssueComment**

Add a comment to an issue:

```typescript
import { addIssueComment } from '@jira-starter/jira-api';

const result = await addIssueComment('PROJ-123', {
  type: 'doc',
  version: 1,
  content: [
    {
      type: 'paragraph',
      content: [{ type: 'text', text: 'New comment' }],
    },
  ],
});
```

#### React Hooks

**useIssueComments**

Fetch comments with caching:

```tsx
function CommentsPanel({ issueKey }: { issueKey: string }) {
  const { data, isLoading } = useIssueComments(issueKey);

  if (isLoading) return <Spinner />;
  if (!data?.success) return <div>Error</div>;

  return (
    <ul>
      {data.data.comments.map((comment) => (
        <li key={comment.id}>{/* Render comment */}</li>
      ))}
    </ul>
  );
}
```

**useAddIssueComment**

Add comment with automatic refetch:

```tsx
function AddCommentButton({ issueKey }: { issueKey: string }) {
  const { mutate, isPending } = useAddIssueComment();

  const handleClick = () => {
    mutate({
      issueKey,
      body: { /* ADF content */ },
    });
  };

  return (
    <Button onClick={handleClick} isDisabled={isPending}>
      Add Comment
    </Button>
  );
}
```
```

## Checklist

- [ ] Identified JIRA API endpoint
- [ ] Added types to `@jira-starter/types` (if needed)
- [ ] Created client function with Result<T>
- [ ] Added comprehensive JSDoc with examples
- [ ] Exported from client index
- [ ] Wrote client tests (80%+ coverage)
- [ ] Created React hooks
- [ ] Exported from hooks index
- [ ] Wrote hook tests
- [ ] Updated package README
- [ ] Updated package exports
- [ ] All tests passing
- [ ] Built package successfully

## Best Practices

### Error Handling

```typescript
// ✅ GOOD - Detailed error messages
if (!response.ok) {
  return {
    success: false,
    error: new Error(
      `Failed to fetch resource: ${response.status} ${response.statusText}`
    ),
  };
}

// ❌ BAD - Generic errors
if (!response.ok) {
  return { success: false, error: new Error('Failed') };
}
```

### Type Safety

```typescript
// ✅ GOOD - Explicit types
const data = (await response.json()) as JiraCommentsResponse;

// ❌ BAD - Implicit any
const data = await response.json();
```

### Query Keys

```typescript
// ✅ GOOD - Structured, hierarchical keys
queryKey: ['issue', issueKey, 'comments', startAt, maxResults]

// ❌ BAD - Flat, unstructured
queryKey: ['comments', issueKey]
```

### Stale Time

```typescript
// ✅ GOOD - Reasonable stale time (30s for most data)
staleTime: 30000

// ❌ BAD - Always refetch (performance hit)
staleTime: 0
```

## Common Patterns

### Pagination

```typescript
export function useIssueCommentsPaginated(issueKey: string) {
  const [page, setPage] = useState(0);
  const pageSize = 50;

  const query = useIssueComments(issueKey, {
    startAt: page * pageSize,
    maxResults: pageSize,
  });

  const nextPage = () => setPage((p) => p + 1);
  const prevPage = () => setPage((p) => Math.max(0, p - 1));

  return {
    ...query,
    page,
    nextPage,
    prevPage,
    hasNextPage: query.data?.success && query.data.data.total > (page + 1) * pageSize,
  };
}
```

### Optimistic Updates

```typescript
export function useAddIssueCommentOptimistic() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addIssueComment,
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: ['issue', variables.issueKey, 'comments'],
      });

      // Snapshot previous value
      const previous = queryClient.getQueryData([
        'issue',
        variables.issueKey,
        'comments',
      ]);

      // Optimistically update
      queryClient.setQueryData(
        ['issue', variables.issueKey, 'comments'],
        (old: any) => {
          if (!old?.success) return old;

          return {
            ...old,
            data: {
              ...old.data,
              comments: [
                ...old.data.comments,
                {
                  id: 'temp-' + Date.now(),
                  body: variables.body,
                  author: { displayName: 'You' },
                  created: new Date().toISOString(),
                },
              ],
            },
          };
        }
      );

      return { previous };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previous) {
        queryClient.setQueryData(
          ['issue', variables.issueKey, 'comments'],
          context.previous
        );
      }
    },
    onSettled: (data, error, variables) => {
      // Refetch to get server state
      queryClient.invalidateQueries({
        queryKey: ['issue', variables.issueKey, 'comments'],
      });
    },
  });
}
```

## Resources

- [JIRA REST API v3](https://developer.atlassian.com/cloud/jira/platform/rest/v3/)
- [TanStack Query Docs](https://tanstack.com/query/latest/docs/react/overview)
- [Result Pattern](..//coding-standards.md#result-pattern-for-error-handling)
