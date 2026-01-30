# ADR 004: Testing Strategy

**Status**: Accepted

**Date**: 2026-01-30

**Deciders**: Development Team

## Context

We need a comprehensive testing strategy that ensures:
- High code quality and reliability
- Fast feedback during development
- Confidence in refactoring and changes
- Minimal maintenance overhead
- Good test coverage (80%+ minimum)
- Integration with CI/CD pipeline

The framework contains multiple package types:
- Utility packages (`@jira-starter/utils`) - Pure functions
- Core packages (`@jira-starter/forge-utils`, `@jira-starter/jira-api`) - Forge integration
- UI packages (`@jira-starter/ui`) - React components
- Applications (`apps/*`) - Complete Forge apps

Each requires different testing approaches.

## Decision

**We will adopt a testing pyramid strategy with Vitest as the primary testing framework.**

### Testing Pyramid

```
        /\
       /E2E\     10% - End-to-end (manual Forge testing)
      /------\
     /Component\ 20% - Component/Integration tests
    /----------\
   /   Unit    \ 70% - Unit tests
  /--------------\
```

- **70% Unit Tests**: Fast, isolated tests for functions and utilities
- **20% Component Tests**: React component behavior and interactions
- **10% E2E Tests**: Manual testing of deployed Forge apps in JIRA

### Technology Stack

- **Vitest 3.x**: Unit and component testing
- **React Testing Library 16.x**: Component testing
- **v8**: Coverage provider
- **happy-dom**: DOM environment for component tests

### Coverage Thresholds

| Package Type | Lines | Functions | Branches | Statements |
|-------------|-------|-----------|----------|------------|
| Utils | 100% | 100% | 100% | 100% |
| UI Components | 90% | 90% | 90% | 90% |
| Core Packages | 80% | 80% | 80% | 80% |
| Applications | 80% | 80% | 80% | 80% |

Enforced via Vitest configuration.

## Consequences

### Positive

1. **Fast Feedback**
   - Vitest runs tests in milliseconds
   - Watch mode for instant feedback
   - Parallel execution across packages
   - Smart re-run based on changes

2. **Type-Safe Testing**
   - Full TypeScript support
   - Type inference in tests
   - Compile-time error detection
   - IntelliSense in test files

3. **Developer Experience**
   - Simple API similar to Jest
   - Built-in snapshot testing
   - Coverage reports in terminal
   - Integrated with Vite

4. **CI/CD Integration**
   - Fast execution in CI (< 30 seconds)
   - Parallel package testing with Turborepo
   - Coverage reports for monitoring
   - Fails build on threshold violations

5. **Maintainability**
   - Tests serve as documentation
   - Refactoring confidence
   - Regression prevention
   - Living specification

6. **Quality Gates**
   - Cannot merge PRs with failing tests
   - Coverage thresholds enforced
   - Linting and type checking required
   - Automated in GitHub Actions

### Negative

1. **Initial Overhead**
   - Writing tests takes time upfront
   - Learning curve for testing patterns
   - Must mock Forge APIs

2. **Maintenance**
   - Tests need updates when code changes
   - Brittle tests can slow development
   - Mocks can get out of sync

3. **Limited E2E Testing**
   - Manual testing in Forge required
   - No automated browser testing
   - Integration gaps possible

4. **Coverage Not Everything**
   - High coverage doesn't guarantee correctness
   - Can encourage testing implementation details
   - May miss edge cases

### Mitigation

- **Test-first approach** reduces initial overhead
- **Clear patterns** in testing guide
- **Shared mock utilities** reduce duplication
- **Focus on behavior** not implementation
- **Regular manual testing** fills E2E gaps

## Alternatives Considered

### 1. Jest

**Description**: Industry-standard JavaScript testing framework.

**Pros**:
- Mature and stable
- Large community
- Extensive documentation
- Rich plugin ecosystem

**Cons**:
- ❌ Slower than Vitest (no Vite integration)
- ❌ Separate configuration from Vite
- ❌ ESM support is complex
- ❌ Not as TypeScript-native

**Verdict**: ❌ Rejected - Vitest provides better integration and performance

### 2. Testing Library Only (No Framework)

**Description**: Use @testing-library/react without a test framework.

**Pros**:
- Minimal dependencies
- Simple setup

**Cons**:
- ❌ No test runner
- ❌ No assertion library
- ❌ No coverage reporting
- ❌ Manual test orchestration

**Verdict**: ❌ Rejected - Need full test framework

### 3. Lower Coverage Thresholds

**Description**: Set thresholds at 50-60% instead of 80-100%.

**Pros**:
- Easier to achieve
- Less test writing
- Faster initial development

**Cons**:
- ❌ Lower quality assurance
- ❌ More bugs in production
- ❌ Less refactoring confidence
- ❌ Poor documentation value

**Verdict**: ❌ Rejected - High quality requires high coverage

### 4. Automated E2E Testing (Playwright/Cypress)

**Description**: Automate browser testing of Forge apps.

**Pros**:
- Catches integration issues
- Tests real user flows
- Validates UI interactions

**Cons**:
- ❌ Very slow (minutes vs seconds)
- ❌ Flaky tests common
- ❌ Complex Forge authentication
- ❌ High maintenance
- ❌ Difficult CI setup

**Verdict**: ❌ Rejected for now - Manual E2E sufficient, may reconsider future

### 5. 100% Coverage for Everything

**Description**: Require 100% coverage across all packages.

**Pros**:
- Maximum code coverage
- Every line tested

**Cons**:
- ❌ Unrealistic for applications
- ❌ Encourages testing implementation
- ❌ Diminishing returns
- ❌ Can slow development too much

**Verdict**: ❌ Rejected - Nuanced thresholds more appropriate

## Implementation

### Vitest Configuration

```typescript
// packages/config/vitest/index.js
export default {
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['./vitest.setup.ts'],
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
};
```

### Package-Specific Thresholds

```typescript
// packages/utils/vitest.config.ts
import baseConfig from '@jira-starter/config-vitest';

export default defineConfig({
  ...baseConfig,
  test: {
    ...baseConfig.test,
    coverage: {
      ...baseConfig.test.coverage,
      thresholds: {
        lines: 100,    // 100% for utils
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
});
```

### Unit Test Pattern

```typescript
// packages/utils/tests/validation.test.ts
import { describe, expect, it } from 'vitest';
import { isValidEmail, isValidJiraKey } from '../src/validation';

describe('isValidEmail', () => {
  it('should return true for valid emails', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
    expect(isValidEmail('test.user+tag@domain.co.uk')).toBe(true);
  });

  it('should return false for invalid emails', () => {
    expect(isValidEmail('invalid')).toBe(false);
    expect(isValidEmail('@example.com')).toBe(false);
    expect(isValidEmail('user@')).toBe(false);
  });

  it('should handle edge cases', () => {
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail(' ')).toBe(false);
  });
});
```

### Component Test Pattern

```typescript
// packages/ui/tests/Button.test.tsx
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../src/components/Button/Button';

describe('Button', () => {
  it('should render children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
  });

  it('should call onClick when clicked', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Click</Button>);
    await user.click(screen.getByRole('button'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should be disabled when isDisabled is true', () => {
    render(<Button isDisabled>Disabled</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

### Mocking Forge APIs

```typescript
// packages/jira-api/tests/setup.ts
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

### CI/CD Integration

```yaml
# .github/workflows/ci.yml
name: CI

on: [push, pull_request]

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

## Testing Principles

### 1. Test Behavior, Not Implementation

```typescript
// ✅ GOOD - Tests behavior
it('should show error message when email is invalid', async () => {
  render(<EmailForm />);
  await user.type(screen.getByLabelText('Email'), 'invalid');
  await user.click(screen.getByRole('button', { name: 'Submit' }));
  expect(screen.getByText('Invalid email address')).toBeInTheDocument();
});

// ❌ BAD - Tests implementation
it('should call validateEmail function', () => {
  const spy = vi.spyOn(utils, 'validateEmail');
  render(<EmailForm />);
  expect(spy).toHaveBeenCalled();
});
```

### 2. Write Readable Tests

```typescript
// ✅ GOOD - Clear and descriptive
describe('UserAvatar', () => {
  it('should display user name when showName is true', () => {
    render(<UserAvatar user={mockUser} showName />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });
});

// ❌ BAD - Unclear
it('test 1', () => {
  render(<UserAvatar user={mockUser} showName />);
  expect(screen.getByText('John Doe')).toBeInTheDocument();
});
```

### 3. Test Edge Cases

```typescript
describe('truncate', () => {
  it('should handle strings shorter than maxLength', () => {
    expect(truncate('Hello', 10)).toBe('Hello');
  });

  it('should handle empty strings', () => {
    expect(truncate('', 5)).toBe('');
  });

  it('should handle maxLength of 0', () => {
    expect(truncate('Hello', 0)).toBe('...');
  });

  it('should handle negative maxLength', () => {
    expect(() => truncate('Hello', -1)).toThrow();
  });
});
```

### 4. Use Descriptive Assertion Messages

```typescript
// ✅ GOOD
expect(result.success, 'Expected API call to succeed').toBe(true);

// ❌ BAD
expect(result.success).toBe(true);
```

## Test Organization

### Directory Structure

```
packages/utils/
├── src/
│   ├── validation.ts
│   └── formatting.ts
└── tests/
    ├── validation.test.ts
    └── formatting.test.ts
```

### Naming Conventions

- Test files: `*.test.ts` or `*.test.tsx`
- Describe blocks: Feature or component name
- Test cases: `should [expected behavior] when [condition]`

### File Organization

```typescript
import { describe, expect, it, beforeEach, afterEach } from 'vitest';

// Imports
// Mock setup

describe('ComponentOrFunction', () => {
  beforeEach(() => {
    // Setup
  });

  afterEach(() => {
    // Cleanup
  });

  describe('specific feature', () => {
    it('should behave correctly in normal case', () => {
      // Test
    });

    it('should handle edge case', () => {
      // Test
    });

    it('should handle errors gracefully', () => {
      // Test
    });
  });
});
```

## Validation

### Success Criteria

- ✅ All packages meet coverage thresholds
- ✅ Tests run in < 30 seconds (all packages)
- ✅ Watch mode provides instant feedback
- ✅ CI fails on test failures
- ✅ Coverage reports generated
- ✅ Tests serve as documentation
- ✅ Regression bugs caught early

### Metrics

- **Unit test execution**: < 10 seconds
- **Component test execution**: < 15 seconds
- **Total test time**: < 30 seconds
- **Coverage**: 80%+ overall, 100% utils, 90% UI

### Monitoring

```bash
# Run tests
pnpm test

# Coverage report
pnpm test:coverage

# Watch mode
pnpm test:watch

# Specific package
cd packages/utils && pnpm test
```

## Manual Testing Requirements

Despite automated testing, manual testing is required for:

1. **Visual appearance** - UI looks correct in JIRA
2. **User experience** - Flows feel natural
3. **Browser compatibility** - Works in all browsers
4. **Forge integration** - Modules appear correctly
5. **Performance** - Acceptable load times
6. **Edge cases** - Unusual user behaviors

### Manual Test Checklist

- [ ] Deploy to development environment
- [ ] Test all modules in JIRA
- [ ] Verify visual appearance
- [ ] Test error handling
- [ ] Check loading states
- [ ] Test accessibility (keyboard navigation)
- [ ] Verify mobile/responsive behavior

## References

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Best Practices](https://testingjavascript.com/)
- [Testing Guide](../.ai/testing-guide.md)

## Future Considerations

- **Playwright E2E**: If Forge testing becomes more feasible
- **Visual regression**: Screenshot testing with Percy or similar
- **Performance testing**: Lighthouse CI integration
- **Mutation testing**: Stryker for test quality validation

## Revision History

- 2026-01-30: Initial decision - Accepted Vitest with testing pyramid strategy
