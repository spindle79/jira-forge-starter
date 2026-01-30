# @jira-starter/types

Shared TypeScript types for the JIRA starter framework.

## Features

### Common Types

- **Result<T>**: Type-safe error handling with success/failure pattern
- **ApiResponse<T>**: Standard API response wrapper
- **PaginatedResponse<T>**: Paginated data responses
- **ApiError**: Standard error structure
- **BaseEntity**: Base interface for entities with timestamps

### Forge Types

- **ForgeContext**: Forge resolver context
- **ForgeManifest**: Forge app manifest structure
- **ForgeModule**: Module definitions
- **ForgePermission**: Permission scopes
- **ForgeStorageEntity**: Storage key-value pairs

### JIRA Types

- **JiraIssue**: Complete JIRA issue structure
- **JiraProject**: JIRA project information
- **JiraUser**: User account details
- **JiraStatus**: Issue status with categories
- **JiraIssueType**: Issue type definitions
- **JiraPriority**: Priority levels
- **JiraComment**: Issue comments
- **JiraAdfDocument**: Atlassian Document Format

## Usage

### Result Pattern

```typescript
import type { Result } from '@jira-starter/types';

async function fetchData(): Promise<Result<string>> {
  try {
    const data = await api.get('/data');
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

const result = await fetchData();
if (result.success) {
  console.log(result.data);
} else {
  console.error(result.error);
}
```

### Forge Context

```typescript
import type { ForgeContext } from '@jira-starter/types';

export async function resolver(req: { context: ForgeContext }) {
  const { accountId, cloudId } = req.context;
  console.log(`User ${accountId} on site ${cloudId}`);
}
```

### JIRA Issues

```typescript
import type { JiraIssue } from '@jira-starter/types';

function displayIssue(issue: JiraIssue) {
  console.log(`${issue.key}: ${issue.fields.summary}`);
  console.log(`Status: ${issue.fields.status.name}`);
  console.log(`Assignee: ${issue.fields.assignee?.displayName ?? 'Unassigned'}`);
}
```

## Type Safety

- All types are strictly typed with no `any`
- Comprehensive JSDoc documentation
- Examples for all major types
- Full IntelliSense support

## Testing

```bash
pnpm test        # Run tests
pnpm type-check  # Type checking only
```
