# @jira-starter/jira-api

Type-safe JIRA API client with React hooks powered by TanStack Query.

## Features

### API Clients

Type-safe wrappers around JIRA REST API v3:

- **Issues**: getIssue, updateIssue, searchIssues, createIssue, deleteIssue
- **Projects**: getProject, getProjects
- **Users**: getUser, getCurrentUser

All clients return `Result<T>` for type-safe error handling.

### React Hooks

TanStack Query-powered hooks with automatic caching and invalidation:

- **useIssue**: Fetch single issue
- **useIssues**: Search issues with JQL
- **useUpdateIssue**: Update issue mutation
- **useCreateIssue**: Create issue mutation
- **useDeleteIssue**: Delete issue mutation
- **useProject**: Fetch single project
- **useProjects**: Fetch all projects
- **useUser**: Fetch user by account ID
- **useCurrentUser**: Fetch current user

## Usage

### API Clients

```typescript
import { getIssue, searchIssues, updateIssue } from '@jira-starter/jira-api';

// Get single issue
const result = await getIssue('PROJ-123');
if (result.success) {
  console.log('Summary:', result.data.fields.summary);
} else {
  console.error('Error:', result.error.message);
}

// Search issues
const searchResult = await searchIssues('project = PROJ AND status = Open', {
  maxResults: 50
});

// Update issue
await updateIssue('PROJ-123', {
  summary: 'Updated summary',
  description: 'New description'
});
```

### React Hooks

```tsx
import { useIssue, useIssues, useUpdateIssue } from '@jira-starter/jira-api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <IssuePanel issueKey="PROJ-123" />
    </QueryClientProvider>
  );
}

function IssuePanel({ issueKey }: { issueKey: string }) {
  const { data, isLoading, error } = useIssue(issueKey);
  const updateMutation = useUpdateIssue(issueKey);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  if (!data?.success) return <div>Failed to load issue</div>;

  const issue = data.data;

  return (
    <div>
      <h2>{issue.fields.summary}</h2>
      <p>Status: {issue.fields.status.name}</p>
      <button
        onClick={() => {
          updateMutation.mutate({
            summary: 'Updated via hook'
          });
        }}
      >
        Update
      </button>
    </div>
  );
}
```

### Search Issues

```tsx
function IssueList() {
  const { data } = useIssues('project = PROJ AND status = Open');

  if (!data?.success) return null;

  return (
    <ul>
      {data.data.issues.map(issue => (
        <li key={issue.id}>
          {issue.key}: {issue.fields.summary}
        </li>
      ))}
    </ul>
  );
}
```

### Create and Delete

```tsx
function IssueActions() {
  const createMutation = useCreateIssue();
  const deleteMutation = useDeleteIssue('PROJ-123');

  return (
    <>
      <button
        onClick={() => {
          createMutation.mutate({
            projectKey: 'PROJ',
            fields: {
              summary: 'New issue',
              issuetype: { id: '10001' }
            }
          });
        }}
      >
        Create Issue
      </button>

      <button onClick={() => deleteMutation.mutate()}>
        Delete Issue
      </button>
    </>
  );
}
```

## Caching Strategy

- **Issues**: 30 second stale time
- **Projects**: 5 minute stale time (less frequent changes)
- **Users**: 10 minute stale time (rarely change)

All queries automatically refetch on window focus and network reconnection.

## Error Handling

All API calls return `Result<T>` type:

```typescript
type Result<T> =
  | { success: true; data: T }
  | { success: false; error: Error };
```

This provides type-safe error handling without throwing exceptions.

## Testing

```bash
pnpm test        # Run tests
pnpm test:watch  # Watch mode
pnpm type-check  # Type checking
```

## Dependencies

- **@forge/api**: Forge API client
- **@tanstack/react-query**: Data fetching and caching
- **@jira-starter/types**: Type definitions
