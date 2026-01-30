# Testing Guide

This guide covers testing strategies, patterns, and best practices for the JIRA Apps Starter Framework. All code must meet minimum coverage thresholds and follow these testing patterns.

## Testing Philosophy

### Testing Pyramid

Follow the testing pyramid approach:

```
        /\
       /E2E\     10% - End-to-end tests (Forge apps in JIRA)
      /------\
     /Component\ 20% - Component/Integration tests
    /----------\
   /   Unit    \ 70% - Unit tests
  /--------------\
```

- **70% Unit Tests**: Fast, isolated tests for functions and utilities
- **20% Component Tests**: React component behavior and interactions
- **10% Integration Tests**: Forge apps running in real JIRA environment

### Coverage Thresholds

Enforced via Vitest configuration:

| Package Type | Coverage Target | Enforced |
|-------------|----------------|----------|
| Utils (`@jira-starter/utils`) | 100% | Yes |
| UI (`@jira-starter/ui`) | 90% | Yes |
| Core packages | 80% | Yes |
| Applications | 80% | Yes |

### What to Test

**DO test**:
- ✅ Public API functions and their contracts
- ✅ Edge cases and boundary conditions
- ✅ Error handling paths
- ✅ User interactions in components
- ✅ Accessibility features
- ✅ Result pattern success and failure paths

**DON'T test**:
- ❌ Implementation details (internal functions)
- ❌ Third-party library internals
- ❌ Trivial getters/setters
- ❌ TypeScript types (type-check does this)

## Vitest Configuration

### Base Configuration

All packages extend `@jira-starter/config-vitest`:

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import baseConfig from '@jira-starter/config-vitest';

export default defineConfig({
  ...baseConfig,
  test: {
    ...baseConfig.test,
    // Package-specific overrides if needed
  },
});
```

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage

# Run tests for specific package
cd packages/utils
pnpm test

# Run specific test file
pnpm test src/validation.test.ts

# Run tests matching pattern
pnpm test --grep="email validation"
```

## Unit Testing Patterns

### Basic Test Structure

```typescript
import { describe, expect, it } from 'vitest';

describe('functionName', () => {
  it('should handle the happy path', () => {
    const result = functionName('valid input');
    expect(result).toBe('expected output');
  });

  it('should handle edge case: empty input', () => {
    const result = functionName('');
    expect(result).toBe('');
  });

  it('should handle edge case: null/undefined', () => {
    expect(() => functionName(null)).toThrow();
    expect(() => functionName(undefined)).toThrow();
  });

  it('should handle invalid input', () => {
    const result = functionName('invalid');
    expect(result).toBe(null);
  });
});
```

### Testing Result Pattern

Functions returning `Result<T>` require testing both paths:

```typescript
import { describe, expect, it, vi } from 'vitest';
import { getFromStorage } from '../src/storage';

// Mock Forge storage
vi.mock('@forge/api', () => ({
  storage: {
    get: vi.fn(),
  },
}));

describe('getFromStorage', () => {
  it('should return success with data when storage has value', async () => {
    const mockData = { name: 'John Doe', email: 'john@example.com' };
    vi.mocked(storage.get).mockResolvedValue(mockData);

    const result = await getFromStorage<typeof mockData>('user');

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(mockData);
    }
  });

  it('should return success with null when storage is empty', async () => {
    vi.mocked(storage.get).mockResolvedValue(null);

    const result = await getFromStorage<string>('missing-key');

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBeNull();
    }
  });

  it('should return failure when storage throws error', async () => {
    const error = new Error('Storage unavailable');
    vi.mocked(storage.get).mockRejectedValue(error);

    const result = await getFromStorage<string>('key');

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBe(error);
      expect(result.error.message).toBe('Storage unavailable');
    }
  });
});
```

### Testing Async Functions

Use `async/await` with Vitest:

```typescript
import { describe, expect, it } from 'vitest';

describe('retry', () => {
  it('should retry failed operations', async () => {
    let attempts = 0;
    const fn = async () => {
      attempts++;
      if (attempts < 3) throw new Error('Temporary failure');
      return 'success';
    };

    const result = await retry(fn, { maxAttempts: 3 });

    expect(result).toBe('success');
    expect(attempts).toBe(3);
  });

  it('should throw after max attempts', async () => {
    const fn = async () => {
      throw new Error('Permanent failure');
    };

    await expect(retry(fn, { maxAttempts: 3 })).rejects.toThrow('Permanent failure');
  });
});
```

### Testing Type Guards

```typescript
import { describe, expect, it } from 'vitest';
import { isDefined, isEmpty } from '../src/validation';

describe('isDefined', () => {
  it('should return true for defined values', () => {
    expect(isDefined(0)).toBe(true);
    expect(isDefined('')).toBe(true);
    expect(isDefined(false)).toBe(true);
    expect(isDefined([])).toBe(true);
    expect(isDefined({})).toBe(true);
  });

  it('should return false for null or undefined', () => {
    expect(isDefined(null)).toBe(false);
    expect(isDefined(undefined)).toBe(false);
  });

  it('should narrow type correctly', () => {
    const value: string | undefined = 'test';

    if (isDefined(value)) {
      // TypeScript knows value is string here
      expect(value.toUpperCase()).toBe('TEST');
    }
  });
});
```

## Component Testing Patterns

### Basic Component Test

```typescript
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '../src/components/Button/Button';

describe('Button', () => {
  it('should render children', () => {
    render(<Button>Click me</Button>);

    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
  });

  it('should apply custom className', () => {
    render(<Button className="custom-class">Button</Button>);

    const button = screen.getByRole('button');
    expect(button.className).toContain('custom-class');
  });

  it('should be disabled when isDisabled prop is true', () => {
    render(<Button isDisabled>Disabled</Button>);

    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

### Testing User Interactions

```typescript
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IssueCard } from '../src/components/IssueCard/IssueCard';

describe('IssueCard interactions', () => {
  const mockIssue = {
    id: '10001',
    key: 'PROJ-1',
    fields: {
      summary: 'Test issue',
      status: { id: '1', name: 'Open', statusCategory: { key: 'new', name: 'New' } },
      issuetype: { id: '1', name: 'Task', iconUrl: 'https://example.com/task.png' },
      reporter: { accountId: 'user1', displayName: 'Test User' },
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
    },
  };

  it('should call onClick when clicked', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<IssueCard issue={mockIssue} onClick={handleClick} />);

    await user.click(screen.getByRole('button'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should call onClick when Enter key is pressed', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<IssueCard issue={mockIssue} onClick={handleClick} />);

    const card = screen.getByRole('button');
    card.focus();
    await user.keyboard('{Enter}');

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should call onClick when Space key is pressed', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<IssueCard issue={mockIssue} onClick={handleClick} />);

    const card = screen.getByRole('button');
    card.focus();
    await user.keyboard(' ');

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should not call onClick for other keys', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<IssueCard issue={mockIssue} onClick={handleClick} />);

    const card = screen.getByRole('button');
    card.focus();
    await user.keyboard('a');

    expect(handleClick).not.toHaveBeenCalled();
  });
});
```

### Testing Accessibility

```typescript
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { UserAvatar } from '../src/components/UserAvatar/UserAvatar';

describe('UserAvatar accessibility', () => {
  const mockUser = {
    accountId: 'user1',
    displayName: 'John Doe',
    avatarUrls: {
      '48x48': 'https://example.com/avatar.png',
    },
  };

  it('should have accessible name', () => {
    render(<UserAvatar user={mockUser} />);

    expect(screen.getByRole('img', { name: 'John Doe' })).toBeInTheDocument();
  });

  it('should handle missing display name', () => {
    const userWithoutName = { ...mockUser, displayName: undefined };

    render(<UserAvatar user={userWithoutName} />);

    expect(screen.getByRole('img')).toBeInTheDocument();
  });
});
```

### Testing Conditional Rendering

```typescript
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from '../src/components/StatusBadge/StatusBadge';

describe('StatusBadge conditional rendering', () => {
  it('should render with default appearance for new status', () => {
    const status = {
      id: '1',
      name: 'To Do',
      statusCategory: { key: 'new', name: 'New' },
    };

    render(<StatusBadge status={status} />);

    expect(screen.getByText('To Do')).toBeInTheDocument();
  });

  it('should render with inprogress appearance for indeterminate status', () => {
    const status = {
      id: '2',
      name: 'In Progress',
      statusCategory: { key: 'indeterminate', name: 'In Progress' },
    };

    render(<StatusBadge status={status} />);

    expect(screen.getByText('In Progress')).toBeInTheDocument();
  });

  it('should render with success appearance for done status', () => {
    const status = {
      id: '3',
      name: 'Done',
      statusCategory: { key: 'done', name: 'Done' },
    };

    render(<StatusBadge status={status} />);

    expect(screen.getByText('Done')).toBeInTheDocument();
  });
});
```

## React Hooks Testing

### Testing TanStack Query Hooks

```typescript
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useIssue } from '../src/hooks/useIssue';
import * as issuesClient from '../src/client/issues';

// Create wrapper for hooks
function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

describe('useIssue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch issue successfully', async () => {
    const mockIssue = {
      id: '10001',
      key: 'PROJ-1',
      fields: { summary: 'Test issue' },
    };

    vi.spyOn(issuesClient, 'getIssue').mockResolvedValue({
      success: true,
      data: mockIssue,
    });

    const { result } = renderHook(() => useIssue('PROJ-1'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.success).toBe(true);
    if (result.current.data?.success) {
      expect(result.current.data.data).toEqual(mockIssue);
    }
  });

  it('should handle fetch error', async () => {
    vi.spyOn(issuesClient, 'getIssue').mockResolvedValue({
      success: false,
      error: new Error('Not found'),
    });

    const { result } = renderHook(() => useIssue('INVALID'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.success).toBe(false);
  });

  it('should not fetch when issueKey is empty', () => {
    const spy = vi.spyOn(issuesClient, 'getIssue');

    const { result } = renderHook(() => useIssue(''), {
      wrapper: createWrapper(),
    });

    expect(result.current.isFetching).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });
});
```

### Testing Custom Hooks

```typescript
import { describe, expect, it } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from '../src/hooks/useLocalStorage';

describe('useLocalStorage', () => {
  it('should initialize with default value', () => {
    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'default')
    );

    expect(result.current[0]).toBe('default');
  });

  it('should update value', () => {
    const { result } = renderHook(() =>
      useLocalStorage('test-key', 'initial')
    );

    act(() => {
      result.current[1]('updated');
    });

    expect(result.current[0]).toBe('updated');
  });
});
```

## Mocking Strategies

### Mocking Forge APIs

```typescript
import { vi } from 'vitest';

// Mock entire module
vi.mock('@forge/api', () => ({
  requestJira: vi.fn(),
  storage: {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  },
}));

// Import mocked module
import { requestJira, storage } from '@forge/api';

// In tests
describe('JIRA API client', () => {
  it('should fetch issue', async () => {
    vi.mocked(requestJira).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: '10001', key: 'PROJ-1' }),
    });

    const result = await getIssue('PROJ-1');

    expect(result.success).toBe(true);
    expect(requestJira).toHaveBeenCalledWith('/rest/api/3/issue/PROJ-1');
  });
});
```

### Mocking Forge Bridge

```typescript
import { vi } from 'vitest';

vi.mock('@forge/bridge', () => ({
  invoke: vi.fn(),
  view: {
    getContext: vi.fn(),
    submit: vi.fn(),
    close: vi.fn(),
  },
}));

import { invoke, view } from '@forge/bridge';

describe('Custom UI component', () => {
  it('should fetch context on mount', async () => {
    const mockContext = {
      extension: {
        issue: { key: 'PROJ-1' },
      },
    };

    vi.mocked(view.getContext).mockResolvedValue(mockContext);

    render(<App />);

    await waitFor(() => {
      expect(view.getContext).toHaveBeenCalled();
    });
  });
});
```

### Partial Mocking

```typescript
import { vi } from 'vitest';
import * as utils from '@jira-starter/utils';

// Mock only specific functions
vi.spyOn(utils, 'delay').mockImplementation(async () => {
  // No actual delay in tests
});

// Other utils functions work normally
expect(utils.capitalize('hello')).toBe('Hello');
```

### Mock Data Factories

Create reusable mock data:

```typescript
// tests/fixtures/jira.ts
import type { JiraIssue, JiraUser, JiraStatus } from '@jira-starter/types';

export function createMockUser(overrides?: Partial<JiraUser>): JiraUser {
  return {
    accountId: 'user-123',
    displayName: 'Test User',
    avatarUrls: {
      '48x48': 'https://example.com/avatar.png',
    },
    ...overrides,
  };
}

export function createMockStatus(overrides?: Partial<JiraStatus>): JiraStatus {
  return {
    id: '1',
    name: 'To Do',
    statusCategory: {
      key: 'new',
      name: 'New',
    },
    ...overrides,
  };
}

export function createMockIssue(overrides?: Partial<JiraIssue>): JiraIssue {
  return {
    id: '10001',
    key: 'PROJ-1',
    fields: {
      summary: 'Test issue',
      status: createMockStatus(),
      issuetype: {
        id: '1',
        name: 'Task',
        iconUrl: 'https://example.com/task.png',
      },
      reporter: createMockUser(),
      created: new Date('2024-01-01').toISOString(),
      updated: new Date('2024-01-02').toISOString(),
      ...overrides?.fields,
    },
    ...overrides,
  };
}

// Usage in tests
import { createMockIssue } from './fixtures/jira';

it('should render issue card', () => {
  const issue = createMockIssue({
    key: 'CUSTOM-123',
    fields: { summary: 'Custom summary' },
  });

  render(<IssueCard issue={issue} />);

  expect(screen.getByText('CUSTOM-123')).toBeInTheDocument();
});
```

## Testing Error Handling

### Testing Error Boundaries

```typescript
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from '../src/components/ErrorBoundary/ErrorBoundary';

function ThrowError() {
  throw new Error('Test error');
}

describe('ErrorBoundary', () => {
  it('should catch and display errors', () => {
    // Suppress console.error for this test
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary fallback={(error) => <div>Error: {error.message}</div>}>
        <ThrowError />
      </ErrorBoundary>
    );

    expect(screen.getByText('Error: Test error')).toBeInTheDocument();

    spy.mockRestore();
  });

  it('should call onError callback', () => {
    const onError = vi.fn();
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary
        fallback={(error) => <div>Error</div>}
        onError={onError}
      >
        <ThrowError />
      </ErrorBoundary>
    );

    expect(onError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.any(Object)
    );

    spy.mockRestore();
  });
});
```

### Testing Try-Catch Blocks

```typescript
import { describe, expect, it } from 'vitest';

describe('error handling', () => {
  it('should handle errors gracefully', async () => {
    const result = await getFromStorage('key');

    if (!result.success) {
      expect(result.error).toBeInstanceOf(Error);
      expect(result.error.message).toBeTruthy();
    }
  });

  it('should throw on invalid input', () => {
    expect(() => {
      validateJiraKey('');
    }).toThrow('JIRA key cannot be empty');
  });
});
```

## Snapshot Testing

Use sparingly for components with stable output:

```typescript
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { Button } from '../src/components/Button/Button';

describe('Button snapshots', () => {
  it('should match snapshot for primary variant', () => {
    const { container } = render(<Button variant="primary">Click</Button>);
    expect(container).toMatchSnapshot();
  });
});
```

**Warning**: Snapshots can become brittle. Prefer explicit assertions.

## Coverage Reports

### Viewing Coverage

```bash
# Generate coverage report
pnpm test:coverage

# Coverage reports in:
# - coverage/index.html (HTML report)
# - coverage/coverage-final.json (JSON report)
```

### Coverage Thresholds

Configured in `vitest.config.ts`:

```typescript
export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
  },
});
```

### Excluding Files from Coverage

```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    coverage: {
      exclude: [
        '**/node_modules/**',
        '**/dist/**',
        '**/*.d.ts',
        '**/*.config.*',
        '**/tests/**',
      ],
    },
  },
});
```

## Integration Testing

### Testing Forge Apps

Integration tests run against deployed Forge apps:

```typescript
// apps/hello-world/tests/integration/panel.test.ts
import { describe, expect, it } from 'vitest';

describe('Issue Panel Integration', () => {
  it('should load panel in JIRA', async () => {
    // This requires Forge app to be deployed
    // Use Forge CLI or Forge GraphQL API for testing

    // Example placeholder - implement based on your needs
    const response = await fetch('https://test-site.atlassian.net/...');
    expect(response.ok).toBe(true);
  });
});
```

**Note**: Integration tests are manual for now. Future enhancement could include automated E2E testing with tools like Playwright.

## Continuous Integration

### GitHub Actions CI

Tests run automatically on push/PR:

```yaml
# .github/workflows/ci.yml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - uses: actions/setup-node@v4
      - run: pnpm install
      - run: pnpm test:coverage
      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

### Local Pre-commit Checks

Husky runs tests on changed files:

```bash
# .husky/pre-commit
pnpm lint-staged
```

## Best Practices

### DO:
- ✅ Write tests as you code (TDD when appropriate)
- ✅ Test behavior, not implementation
- ✅ Use descriptive test names (it('should...'))
- ✅ Test edge cases and error paths
- ✅ Keep tests focused and independent
- ✅ Use factories for complex mock data
- ✅ Clean up mocks after each test

### DON'T:
- ❌ Test private functions directly
- ❌ Write tests that depend on execution order
- ❌ Mock everything (test real code when possible)
- ❌ Ignore failing tests
- ❌ Skip edge case testing
- ❌ Leave console.log in tests
- ❌ Commit code without meeting coverage thresholds

## Debugging Tests

### Running Single Test

```bash
# Run specific test file
pnpm test src/validation.test.ts

# Run specific test by name
pnpm test --grep="should validate email"

# Run in watch mode
pnpm test:watch
```

### Using debugger

```typescript
import { describe, expect, it } from 'vitest';

describe('debug example', () => {
  it('should debug this test', () => {
    debugger; // Execution will pause here if running with --inspect
    const result = someFunction();
    expect(result).toBe(expected);
  });
});
```

Run with:
```bash
node --inspect-brk ./node_modules/.bin/vitest run
```

### Verbose Output

```bash
# Show console.log output
pnpm test --reporter=verbose

# Show all test results
pnpm test --reporter=dot
```

## Summary

Effective testing ensures:

1. **Quality**: Catch bugs before production
2. **Confidence**: Refactor without fear
3. **Documentation**: Tests document expected behavior
4. **Speed**: Fast feedback loop during development
5. **Reliability**: Consistent behavior across environments

**Remember**: Tests are documentation. Write them clearly.
