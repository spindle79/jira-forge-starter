# @jira-starter/config-vitest

Shared Vitest configurations for the JIRA starter framework.

## Configurations

### index.js
Base Vitest configuration for all packages.

**Features**:
- Global test APIs
- v8 coverage provider
- 80% coverage thresholds
- JSON, HTML, and text reporters
- Comprehensive exclusion patterns

### react.js
Extends base configuration for React components.

**Features**:
- React plugin for JSX/TSX support
- happy-dom environment for fast DOM testing
- Setup file support

## Usage

### For Non-React Packages

Create `vitest.config.ts`:

```typescript
import { defineConfig, mergeConfig } from 'vitest/config';
import baseConfig from '@jira-starter/config-vitest';

export default mergeConfig(
  baseConfig,
  defineConfig({
    // Your custom config
  })
);
```

### For React Packages

Create `vitest.config.ts`:

```typescript
import { defineConfig } from 'vitest/config';
import reactConfig from '@jira-starter/config-vitest/react';

export default reactConfig;
```

Create `vitest.setup.ts`:

```typescript
import '@testing-library/jest-dom/vitest';
```

## Coverage Thresholds

All packages must meet these coverage requirements:

- **Lines**: 80%
- **Functions**: 80%
- **Branches**: 80%
- **Statements**: 80%

Higher thresholds for specific packages:
- **Utils**: 100% (critical utilities)
- **Components**: 90% (UI components)

## Testing Patterns

### Unit Tests
```typescript
import { describe, it, expect } from 'vitest';

describe('MyFunction', () => {
  it('should return expected result', () => {
    expect(myFunction('input')).toBe('output');
  });
});
```

### Component Tests
```typescript
import { render, screen } from '@testing-library/react';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```
