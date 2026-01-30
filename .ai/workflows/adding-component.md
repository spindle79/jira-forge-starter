# Workflow: Adding a UI Component

Step-by-step guide for adding a new React component to the `@jira-starter/ui` package.

## Prerequisites

- Understanding of React and TypeScript
- Familiarity with Atlassian Design System (@atlaskit)
- Tailwind CSS knowledge

## Component Types

| Type | Description | Examples |
|------|-------------|----------|
| **Atlaskit Wrapper** | Wrapper around @atlaskit component | Button, Spinner, Avatar |
| **JIRA-Specific** | Components for JIRA entities | IssueCard, StatusBadge, UserAvatar |
| **Utility** | Helper components | ErrorBoundary, LoadingState |
| **Layout** | Layout and structure | Container, Grid, Stack |

## Step 1: Plan Component

### Define Purpose

Answer these questions:
- What does the component do?
- What props does it need?
- Is there an existing @atlaskit component to wrap?
- Will it be used across multiple apps?

### Check Existing Components

Before creating, verify component doesn't already exist:

```bash
# Search existing components
ls packages/ui/src/components/

# Check @atlaskit for existing solution
pnpm info @atlaskit/[component-name]
```

## Step 2: Create Component Structure

### Directory Structure

```bash
cd packages/ui/src/components

# Create component directory
mkdir ComponentName
cd ComponentName

# Create files
touch ComponentName.tsx
touch ComponentName.types.ts  # Optional for complex types
touch index.ts
```

Final structure:
```
packages/ui/src/components/ComponentName/
├── ComponentName.tsx
├── ComponentName.types.ts (optional)
└── index.ts
```

## Step 3: Define Types

### ComponentName.types.ts (if needed)

For components with complex types:

```typescript
// ComponentName.types.ts
import type { ReactNode } from 'react';

/**
 * Props for ComponentName component
 */
export interface ComponentNameProps {
  /**
   * Required prop description
   */
  requiredProp: string;

  /**
   * Optional prop description
   * @default defaultValue
   */
  optionalProp?: number;

  /**
   * Callback when action occurs
   */
  onAction?: (data: string) => void;

  /**
   * Child elements
   */
  children?: ReactNode;

  /**
   * Additional CSS classes
   */
  className?: string;
}
```

### Or inline in ComponentName.tsx

For simple components:

```typescript
// ComponentName.tsx
export interface ComponentNameProps {
  /** Prop description */
  prop: string;
  className?: string;
}
```

## Step 4: Implement Component

### Atlaskit Wrapper Example

```tsx
// Button.tsx
import AtlaskitButton from '@atlaskit/button';
import type { ReactNode } from 'react';
import { cn } from '@jira-starter/utils';

export interface ButtonProps {
  /**
   * Button variant
   * @default 'default'
   */
  variant?: 'primary' | 'default' | 'subtle' | 'link' | 'danger' | 'warning';

  /**
   * Button content
   */
  children: ReactNode;

  /**
   * Click handler
   */
  onClick?: () => void;

  /**
   * Disabled state
   * @default false
   */
  isDisabled?: boolean;

  /**
   * Loading state
   * @default false
   */
  isLoading?: boolean;

  /**
   * Additional CSS classes
   */
  className?: string;
}

/**
 * Button component wrapping Atlaskit Button
 *
 * Provides consistent button styling and behavior across the application.
 *
 * @example
 * ```tsx
 * <Button variant="primary" onClick={handleClick}>
 *   Save Changes
 * </Button>
 * ```
 *
 * @example
 * ```tsx
 * <Button variant="danger" isDisabled>
 *   Delete
 * </Button>
 * ```
 */
export function Button({
  variant = 'default',
  children,
  onClick,
  isDisabled = false,
  isLoading = false,
  className,
}: ButtonProps) {
  return (
    <AtlaskitButton
      appearance={variant}
      onClick={onClick}
      isDisabled={isDisabled}
      isLoading={isLoading}
      className={cn(className)}
    >
      {children}
    </AtlaskitButton>
  );
}
```

### JIRA-Specific Component Example

```tsx
// IssueTypeIcon.tsx
import type { JiraIssueType } from '@jira-starter/types';
import { cn } from '@jira-starter/utils';

export interface IssueTypeIconProps {
  /**
   * JIRA issue type
   */
  issueType: JiraIssueType;

  /**
   * Icon size
   * @default 'medium'
   */
  size?: 'small' | 'medium' | 'large';

  /**
   * Additional CSS classes
   */
  className?: string;
}

const sizeMap = {
  small: 'w-4 h-4',
  medium: 'w-6 h-6',
  large: 'w-8 h-8',
};

/**
 * Displays JIRA issue type icon
 *
 * Shows the issue type icon with proper sizing and accessibility.
 *
 * @example
 * ```tsx
 * <IssueTypeIcon issueType={issue.fields.issuetype} size="medium" />
 * ```
 */
export function IssueTypeIcon({
  issueType,
  size = 'medium',
  className,
}: IssueTypeIconProps) {
  return (
    <img
      src={issueType.iconUrl}
      alt={issueType.name}
      className={cn(sizeMap[size], className)}
      role="img"
      aria-label={`${issueType.name} issue type`}
    />
  );
}
```

### Composite Component Example

```tsx
// PriorityBadge.tsx
import Lozenge from '@atlaskit/lozenge';
import type { JiraPriority } from '@jira-starter/types';

export interface PriorityBadgeProps {
  /**
   * JIRA priority
   */
  priority: JiraPriority;

  /**
   * Additional CSS classes
   */
  className?: string;
}

/**
 * Maps priority to Atlaskit Lozenge appearance
 */
function getPriorityAppearance(
  priorityName: string
): 'default' | 'success' | 'removed' | 'inprogress' | 'new' | 'moved' {
  const name = priorityName.toLowerCase();

  if (name.includes('highest') || name.includes('blocker')) {
    return 'removed'; // Red
  }
  if (name.includes('high')) {
    return 'moved'; // Orange
  }
  if (name.includes('medium')) {
    return 'inprogress'; // Blue
  }
  if (name.includes('low')) {
    return 'default'; // Gray
  }

  return 'default';
}

/**
 * Displays JIRA priority badge
 *
 * Shows priority with appropriate color coding using Atlaskit Lozenge.
 *
 * @example
 * ```tsx
 * <PriorityBadge priority={issue.fields.priority} />
 * ```
 */
export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  if (!priority) return null;

  return (
    <Lozenge
      appearance={getPriorityAppearance(priority.name)}
      className={className}
    >
      {priority.name}
    </Lozenge>
  );
}
```

## Step 5: Create Index Export

```typescript
// index.ts
export { ComponentName } from './ComponentName';
export type { ComponentNameProps } from './ComponentName';
```

## Step 6: Export from Package

Update `packages/ui/src/index.ts`:

```typescript
// ... existing exports

// New component
export { ComponentName } from './components/ComponentName';
export type { ComponentNameProps } from './components/ComponentName';
```

## Step 7: Write Tests

### Create Test File

```bash
cd packages/ui/tests
touch ComponentName.test.tsx
```

### Basic Component Test

```tsx
// tests/ComponentName.test.tsx
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentName } from '../src/components/ComponentName/ComponentName';

describe('ComponentName', () => {
  it('should render with required props', () => {
    render(<ComponentName requiredProp="value" />);

    expect(screen.getByText('value')).toBeInTheDocument();
  });

  it('should apply custom className', () => {
    render(<ComponentName requiredProp="value" className="custom-class" />);

    const element = screen.getByRole('button'); // Adjust role as needed
    expect(element.className).toContain('custom-class');
  });

  it('should handle user interaction', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<ComponentName requiredProp="value" onClick={handleClick} />);

    await user.click(screen.getByRole('button'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should be keyboard accessible', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<ComponentName requiredProp="value" onClick={handleClick} />);

    const element = screen.getByRole('button');
    element.focus();

    await user.keyboard('{Enter}');
    expect(handleClick).toHaveBeenCalledTimes(1);

    await user.keyboard(' ');
    expect(handleClick).toHaveBeenCalledTimes(2);
  });
});
```

### Testing with Props

```tsx
describe('ComponentName variants', () => {
  it('should render primary variant', () => {
    render(<ComponentName variant="primary">Primary</ComponentName>);

    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('should render disabled state', () => {
    render(<ComponentName isDisabled>Disabled</ComponentName>);

    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('should render loading state', () => {
    render(<ComponentName isLoading>Loading</ComponentName>);

    expect(screen.getByRole('button')).toBeInTheDocument();
    // Check for loading indicator
  });
});
```

### Testing Accessibility

```tsx
describe('ComponentName accessibility', () => {
  it('should have accessible name', () => {
    render(<ComponentName aria-label="Accessible Name" />);

    expect(screen.getByRole('button', { name: 'Accessible Name' })).toBeInTheDocument();
  });

  it('should support keyboard navigation', async () => {
    const user = userEvent.setup();

    render(
      <div>
        <ComponentName>First</ComponentName>
        <ComponentName>Second</ComponentName>
      </div>
    );

    await user.tab();
    expect(screen.getByText('First')).toHaveFocus();

    await user.tab();
    expect(screen.getByText('Second')).toHaveFocus();
  });
});
```

## Step 8: Run Tests

```bash
cd packages/ui

# Run tests
pnpm test

# Run with coverage
pnpm test:coverage

# Verify 90%+ coverage achieved
```

## Step 9: Update Package README

Update `packages/ui/README.md`:

```markdown
### ComponentName

Description of the component.

```tsx
import { ComponentName } from '@jira-starter/ui';

function MyComponent() {
  return (
    <ComponentName requiredProp="value" onClick={handleClick}>
      Content
    </ComponentName>
  );
}
```

**Props**:
- `requiredProp` (required): Description
- `optionalProp` (optional): Description
- `onAction` (optional): Callback description
```

## Step 10: Create Usage Example

Create example in app (optional):

```tsx
// apps/hello-world/src/frontend/examples/ComponentExample.tsx
import { ComponentName } from '@jira-starter/ui';

export function ComponentExample() {
  return (
    <div className="space-y-4">
      <h2>ComponentName Examples</h2>

      <div>
        <h3>Default</h3>
        <ComponentName requiredProp="value">Default</ComponentName>
      </div>

      <div>
        <h3>With Options</h3>
        <ComponentName
          requiredProp="value"
          optionalProp={42}
          onClick={() => console.log('clicked')}
        >
          Interactive
        </ComponentName>
      </div>
    </div>
  );
}
```

## Checklist

- [ ] Planned component purpose and props
- [ ] Checked for existing components
- [ ] Created component directory structure
- [ ] Defined TypeScript types with JSDoc
- [ ] Implemented component with Atlaskit/Tailwind
- [ ] Added accessibility features (ARIA, keyboard)
- [ ] Created index.ts export
- [ ] Exported from package index
- [ ] Wrote comprehensive tests (90%+ coverage)
- [ ] All tests passing
- [ ] Updated package README
- [ ] Created usage examples
- [ ] Built package (`pnpm build`)
- [ ] Verified in consuming app

## Best Practices

### TypeScript

```typescript
// ✅ GOOD - Explicit types, JSDoc
export interface ButtonProps {
  /** Button text */
  children: ReactNode;
  /** Click handler */
  onClick?: () => void;
}

// ❌ BAD - No types, no docs
export function Button({ children, onClick }: any) {
  // ...
}
```

### Accessibility

```tsx
// ✅ GOOD - ARIA labels, keyboard support
<button
  onClick={handleClick}
  onKeyDown={handleKeyDown}
  aria-label="Close dialog"
  aria-pressed={isActive}
>
  {children}
</button>

// ❌ BAD - No accessibility
<div onClick={handleClick}>{children}</div>
```

### Styling

```tsx
// ✅ GOOD - Tailwind with cn() utility
import { cn } from '@jira-starter/utils';

<div className={cn('p-4 border rounded', className)} />

// ❌ BAD - String concatenation
<div className={'p-4 border rounded ' + className} />
```

### Error Handling

```tsx
// ✅ GOOD - Graceful degradation
export function UserAvatar({ user }: { user: JiraUser }) {
  if (!user) return null;

  return (
    <Avatar
      src={user.avatarUrls?.['48x48']}
      name={user.displayName ?? 'Unknown User'}
    />
  );
}

// ❌ BAD - Assumes data exists
export function UserAvatar({ user }: { user: JiraUser }) {
  return <Avatar src={user.avatarUrls['48x48']} name={user.displayName} />;
}
```

## Common Patterns

### Controlled vs Uncontrolled

```tsx
// Controlled component
export function Input({ value, onChange }: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

// Uncontrolled component with ref
export function Input({ defaultValue }: { defaultValue?: string }) {
  const ref = useRef<HTMLInputElement>(null);

  return <input ref={ref} defaultValue={defaultValue} />;
}
```

### Compound Components

```tsx
// Container component
export function Card({ children, className }: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn('border rounded p-4', className)}>{children}</div>;
}

// Sub-components
Card.Header = function CardHeader({ children }: { children: ReactNode }) {
  return <div className="font-bold mb-2">{children}</div>;
};

Card.Body = function CardBody({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
};

// Usage
<Card>
  <Card.Header>Title</Card.Header>
  <Card.Body>Content</Card.Body>
</Card>
```

### Forwarding Refs

```tsx
import { forwardRef } from 'react';

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={cn('border rounded px-2 py-1', className)}
        {...props}
      />
    );
  }
);
```

## Common Issues

### Component Not Found

**Problem**: Import fails in consuming app

**Solution**:
1. Verify export in component index.ts
2. Verify export in package index.ts
3. Rebuild package: `pnpm build`
4. Check consuming app has latest version

### Styling Not Applied

**Problem**: Tailwind classes don't work

**Solution**:
1. Verify Tailwind config includes component paths
2. Import UI styles: `import '@jira-starter/ui/styles'`
3. Check className prop is passed through

### Tests Failing

**Problem**: Tests fail with "not in document"

**Solution**:
1. Check role matches component (button, img, etc.)
2. Use `screen.debug()` to see rendered output
3. Ensure component is rendered before assertions

## Resources

- [Atlassian Design System](https://atlassian.design/)
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)
- [Testing Library](https://testing-library.com/react)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [ARIA Practices](https://www.w3.org/WAI/ARIA/apg/)
