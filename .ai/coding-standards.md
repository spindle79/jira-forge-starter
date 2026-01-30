# Coding Standards

This document outlines the coding standards and best practices for the JIRA Apps Starter Framework. All code must adhere to these standards to ensure consistency, maintainability, and quality.

## DRY Principles (Don't Repeat Yourself)

### Single Source of Truth

**NEVER duplicate code across packages.** Use the appropriate shared package:

- **Types**: All TypeScript types belong in `@jira-starter/types`
- **Utilities**: General utilities belong in `@jira-starter/utils`
- **Forge Utilities**: Forge-specific utilities belong in `@jira-starter/forge-utils`
- **UI Components**: Reusable components belong in `@jira-starter/ui`
- **JIRA API**: All JIRA API calls belong in `@jira-starter/jira-api`
- **Configurations**: Shared configs belong in `@jira-starter/config-*`

### Code Reuse Hierarchy

```
1. Check if functionality exists in shared packages
2. If not, check if it should be added to a shared package
3. Only implement locally if truly app-specific
4. If implementing locally and it becomes useful elsewhere, extract to shared package
```

### Example: The WRONG Way ❌

```typescript
// apps/hello-world/src/utils/validation.ts
export function isValidEmail(email: string): boolean {
  // Duplicated validation logic
}

// apps/issue-panel-app/src/helpers/validators.ts
export function validateEmail(email: string): boolean {
  // Same logic, different name
}
```

### Example: The RIGHT Way ✅

```typescript
// packages/utils/src/validation.ts
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// apps/hello-world/src/component.tsx
import { isValidEmail } from '@jira-starter/utils';
```

## TypeScript Standards

### Strict Mode Required

All packages MUST use strict TypeScript mode:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### No `any` Types

**NEVER use `any` types.** ESLint enforces this as an error.

```typescript
// ❌ WRONG
function processData(data: any) {
  return data.value;
}

// ✅ CORRECT - Use unknown and type guard
function processData(data: unknown) {
  if (typeof data === 'object' && data !== null && 'value' in data) {
    return (data as { value: string }).value;
  }
  throw new Error('Invalid data structure');
}

// ✅ BETTER - Use proper typing
interface DataStructure {
  value: string;
}

function processData(data: DataStructure) {
  return data.value;
}
```

### Result Pattern for Error Handling

All error-prone operations MUST return `Result<T>`:

```typescript
import type { Result } from '@jira-starter/types';

// ✅ CORRECT
export async function getIssue(issueKey: string): Promise<Result<JiraIssue>> {
  try {
    const response = await requestJira(`/rest/api/3/issue/${issueKey}`);
    if (!response.ok) {
      return { success: false, error: new Error(`Failed: ${response.status}`) };
    }
    const data = await response.json();
    return { success: true, data: data as JiraIssue };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

// Usage with type safety
const result = await getIssue('PROJ-123');
if (result.success) {
  console.log(result.data.fields.summary); // Type-safe access
} else {
  console.error(result.error.message);
}
```

### Type Imports

Always use explicit type imports for better tree-shaking:

```typescript
// ✅ CORRECT
import type { JiraIssue, JiraUser } from '@jira-starter/types';
import { getIssue } from '@jira-starter/jira-api';

// ❌ WRONG
import { JiraIssue, JiraUser, getIssue } from '@jira-starter/jira-api';
```

### Comprehensive Type Definitions

All function parameters, return types, and variables should be explicitly typed:

```typescript
// ✅ CORRECT
export function truncate(
  str: string,
  maxLength: number,
  options?: { ellipsis?: string }
): string {
  const ellipsis = options?.ellipsis ?? '...';
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - ellipsis.length) + ellipsis;
}

// ❌ WRONG - Implicit types
export function truncate(str, maxLength, options) {
  // TypeScript infers, but explicit is better
}
```

## React Patterns

### Component Structure

All React components follow this structure:

```tsx
import type { ReactNode } from 'react';
import { cn } from '@jira-starter/utils';

/**
 * Props documentation with JSDoc
 */
export interface ComponentNameProps {
  /** Required prop with description */
  requiredProp: string;
  /** Optional prop with description */
  optionalProp?: number;
  /** Callback prop */
  onAction?: () => void;
  /** Children for composition */
  children?: ReactNode;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Component description with usage example
 *
 * @example
 * ```tsx
 * <ComponentName requiredProp="value" onAction={() => console.log('clicked')}>
 *   Content
 * </ComponentName>
 * ```
 */
export function ComponentName({
  requiredProp,
  optionalProp = 42,
  onAction,
  children,
  className,
}: ComponentNameProps) {
  return (
    <div className={cn('base-classes', className)}>
      {/* Component implementation */}
    </div>
  );
}
```

### Hooks Usage

#### TanStack Query Hooks

All data fetching uses TanStack Query:

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getIssue, updateIssue } from '@jira-starter/jira-api';

// Query hook
export function useIssue(issueKey: string) {
  return useQuery({
    queryKey: ['issue', issueKey],
    queryFn: () => getIssue(issueKey),
    enabled: !!issueKey,
    staleTime: 30000, // 30 seconds
  });
}

// Mutation hook
export function useUpdateIssue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: { issueKey: string; updates: Partial<JiraIssue> }) =>
      updateIssue(params.issueKey, params.updates),
    onSuccess: (result, variables) => {
      if (result.success) {
        // Invalidate and refetch
        queryClient.invalidateQueries({ queryKey: ['issue', variables.issueKey] });
      }
    },
  });
}
```

#### Custom Hooks

Custom hooks follow React conventions:

```typescript
import { useState, useEffect } from 'react';

/**
 * Custom hook for tracking component mount state
 */
export function useIsMounted(): boolean {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  return isMounted;
}
```

### Accessibility

All interactive components MUST be accessible:

```tsx
// ✅ Keyboard accessible
<div
  role="button"
  tabIndex={0}
  onClick={handleClick}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  }}
  aria-label="Descriptive label"
>
  Click me
</div>
```

## Forge Patterns

### Manifest Structure

All Forge manifests follow this structure:

```yaml
app:
  id: ari:cloud:ecosystem::app/your-app-id

modules:
  jira:issuePanel:
    - key: issue-panel-key
      function: issue-panel-resolver
      resource: issue-panel-resource
      title: Panel Title

function:
  - key: issue-panel-resolver
    handler: index.issuePanelResolver

resources:
  - key: issue-panel-resource
    path: static/issue-panel

permissions:
  scopes:
    - read:jira-work
    - read:jira-user
    - storage:app
```

### Resolver Pattern

All resolvers use ForgeContext and Result pattern:

```typescript
import type { ForgeContext } from '@jira-starter/types';
import { getFromStorage, setInStorage } from '@jira-starter/forge-utils';

/**
 * Issue panel resolver
 */
export async function issuePanelResolver(req: {
  context: ForgeContext;
  payload: { issueKey: string };
}) {
  const { context, payload } = req;

  // Use Result pattern
  const result = await getFromStorage<number>(`views:${payload.issueKey}`);
  const viewCount = result.success && result.data ? result.data : 0;

  await setInStorage(`views:${payload.issueKey}`, viewCount + 1);

  return {
    issueKey: payload.issueKey,
    viewCount: viewCount + 1,
    user: context.accountId,
  };
}
```

### Storage Pattern

Always use forge-utils wrappers with Result pattern:

```typescript
import { getFromStorage, setInStorage, getUserScopedKey } from '@jira-starter/forge-utils';

// ✅ CORRECT - Type-safe with Result
const result = await getFromStorage<UserSettings>('settings');
if (result.success) {
  const settings = result.data;
  // Use settings
} else {
  console.error('Failed to get settings:', result.error);
}

// ✅ User-scoped storage
const key = getUserScopedKey(context, 'preferences');
await setInStorage(key, userPreferences);

// ❌ WRONG - Direct storage usage without Result
const settings = await storage.get('settings'); // No error handling, no types
```

### Custom UI Pattern

All Custom UI apps follow this Vite configuration:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './', // CRITICAL: Must be './' for Forge
  build: {
    outDir: '../../static/module-name',
    emptyOutDir: true,
  },
});
```

Frontend entry point pattern:

```tsx
import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { invoke, view } from '@forge/bridge';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App } from './App';
import '@jira-starter/ui/styles';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function Root() {
  const [context, setContext] = useState<any>(null);

  useEffect(() => {
    view.getContext().then(setContext);
  }, []);

  if (!context) return <div>Loading...</div>;

  return (
    <QueryClientProvider client={queryClient}>
      <App context={context} />
    </QueryClientProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
```

## Testing Requirements

### Coverage Thresholds

- **Utility packages** (`@jira-starter/utils`): 100% coverage
- **UI components** (`@jira-starter/ui`): 90% coverage
- **Core packages** (`@jira-starter/forge-utils`, `@jira-starter/jira-api`): 80% coverage
- **Applications**: 80% coverage

### Test Structure

All tests follow this structure:

```typescript
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

describe('ComponentName', () => {
  beforeEach(() => {
    // Setup before each test
  });

  afterEach(() => {
    // Cleanup after each test
    vi.clearAllMocks();
  });

  it('should render with required props', () => {
    render(<ComponentName requiredProp="value" />);
    expect(screen.getByText('value')).toBeInTheDocument();
  });

  it('should handle user interaction', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<ComponentName requiredProp="value" onClick={handleClick} />);

    await user.click(screen.getByRole('button'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should handle edge cases', () => {
    // Test edge cases
  });

  it('should handle errors gracefully', () => {
    // Test error handling
  });
});
```

### Mocking Forge APIs

Always mock `@forge/api` in tests:

```typescript
import { vi } from 'vitest';

vi.mock('@forge/api', () => ({
  requestJira: vi.fn(),
  storage: {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  },
}));
```

## Documentation Standards

### JSDoc Requirements

All exported functions, classes, types, and constants MUST have JSDoc:

```typescript
/**
 * Truncates a string to a maximum length and adds ellipsis
 *
 * @param str - The string to truncate
 * @param maxLength - Maximum length including ellipsis
 * @param options - Optional configuration
 * @param options.ellipsis - Custom ellipsis string (default: '...')
 * @returns Truncated string with ellipsis if needed
 *
 * @example
 * ```typescript
 * truncate('Hello World', 8); // 'Hello...'
 * truncate('Hello', 10); // 'Hello'
 * truncate('Hello World', 8, { ellipsis: '…' }); // 'Hello W…'
 * ```
 */
export function truncate(
  str: string,
  maxLength: number,
  options?: { ellipsis?: string }
): string {
  const ellipsis = options?.ellipsis ?? '...';
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - ellipsis.length) + ellipsis;
}
```

### README Requirements

Every package MUST have a comprehensive README with:

1. **Overview** - What the package does
2. **Installation** - How to use it in the monorepo
3. **Usage** - Code examples for main features
4. **API Reference** - All exported functions/components
5. **Testing** - How to run tests
6. **Dependencies** - What it depends on

## Code Quality

### Linting

All code must pass ESLint with zero warnings:

```bash
pnpm lint
```

Fix auto-fixable issues:

```bash
pnpm lint:fix
```

### Formatting

All code must be formatted with Prettier:

```bash
pnpm format
```

This runs automatically via lint-staged on commit.

### Type Checking

All code must pass TypeScript type checking:

```bash
pnpm type-check
```

### Commit Messages

All commits MUST follow Conventional Commits:

```
type(scope): subject

body

footer
```

**Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `ci`, `build`

**Examples**:
- `feat(ui): add IssueCard component`
- `fix(forge-utils): handle null values in storage`
- `docs(readme): update installation instructions`
- `test(utils): add tests for retry function`

Commitlint enforces this via git hooks.

## File Organization

### Package Structure

```
packages/package-name/
├── src/
│   ├── index.ts (main export)
│   ├── component1/
│   │   ├── Component1.tsx
│   │   └── Component1.types.ts (if complex)
│   └── utils/
│       └── helpers.ts
├── tests/
│   ├── Component1.test.tsx
│   └── helpers.test.ts
├── package.json
├── tsconfig.json (extends @jira-starter/config-typescript)
├── vitest.config.ts (extends @jira-starter/config-vitest)
└── README.md
```

### Import Order

Organize imports in this order:

```typescript
// 1. External dependencies
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

// 2. Internal monorepo packages
import type { JiraIssue } from '@jira-starter/types';
import { cn } from '@jira-starter/utils';
import { Button } from '@jira-starter/ui';

// 3. Relative imports
import { ComponentName } from './ComponentName';
import type { LocalType } from './types';
```

## Performance Considerations

### React Optimization

- Use `React.memo` for expensive components
- Use `useMemo` and `useCallback` appropriately (not prematurely)
- Avoid inline function definitions in JSX props

```tsx
// ✅ CORRECT - Memoized callback
const handleClick = useCallback(() => {
  console.log('clicked');
}, []);

// ❌ WRONG - New function on every render
<Button onClick={() => console.log('clicked')} />
```

### TanStack Query Best Practices

- Set appropriate `staleTime` to reduce unnecessary refetches
- Use query invalidation instead of manual refetches
- Implement optimistic updates for better UX

```typescript
const { mutate } = useMutation({
  mutationFn: updateIssue,
  onMutate: async (variables) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries({ queryKey: ['issue', variables.issueKey] });

    // Snapshot previous value
    const previous = queryClient.getQueryData(['issue', variables.issueKey]);

    // Optimistically update
    queryClient.setQueryData(['issue', variables.issueKey], variables.updates);

    return { previous };
  },
  onError: (err, variables, context) => {
    // Rollback on error
    if (context?.previous) {
      queryClient.setQueryData(['issue', variables.issueKey], context.previous);
    }
  },
});
```

## Security Considerations

### Input Validation

Always validate user input:

```typescript
import { isValidEmail, isValidJiraKey } from '@jira-starter/utils';

function processInput(email: string, issueKey: string) {
  if (!isValidEmail(email)) {
    throw new Error('Invalid email address');
  }

  if (!isValidJiraKey(issueKey)) {
    throw new Error('Invalid JIRA issue key');
  }

  // Proceed with validated input
}
```

### Forge Permissions

Always request minimum required permissions:

```yaml
permissions:
  scopes:
    - read:jira-work  # Only if reading issues
    - write:jira-work # Only if modifying issues
    - storage:app     # Only if using storage
```

### Sensitive Data

NEVER log sensitive data:

```typescript
// ❌ WRONG
console.log('User context:', context); // May contain sensitive info

// ✅ CORRECT
console.log('Processing request for user:', context.accountId);
```

## Summary

Following these coding standards ensures:

1. **Consistency** - All code looks like it was written by one person
2. **Maintainability** - Code is easy to understand and modify
3. **Type Safety** - Bugs caught at compile time, not runtime
4. **Quality** - High test coverage and comprehensive documentation
5. **Performance** - Optimized patterns for React and data fetching
6. **Security** - Validated input and appropriate permissions

**When in doubt, check existing code in shared packages for examples.**
