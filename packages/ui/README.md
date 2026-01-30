# @jira-starter/ui

Shared React UI components for the JIRA starter framework built with Atlaskit and Tailwind CSS.

## Features

### Components

- **Button**: Atlaskit button wrapper with variants
- **Spinner**: Loading spinner component
- **ErrorBoundary**: React error boundary for graceful error handling
- **IssueCard**: Display JIRA issues with status, assignee, and priority
- **StatusBadge**: JIRA issue status badge
- **UserAvatar**: User avatar with optional display name

All components are built with:
- Atlassian Design System (@atlaskit)
- Tailwind CSS for custom styling
- Full TypeScript support
- 90%+ test coverage
- Accessibility built-in

## Installation

This package is already part of the monorepo. Import components directly:

```tsx
import { Button, Spinner, IssueCard } from '@jira-starter/ui';
import '@jira-starter/ui/styles'; // Import styles
```

## Usage

### Button

```tsx
import { Button } from '@jira-starter/ui';

function MyComponent() {
  return (
    <>
      <Button variant="primary" onClick={() => console.log('Clicked')}>
        Primary Button
      </Button>

      <Button variant="danger" isDisabled>
        Disabled Danger Button
      </Button>

      <Button variant="subtle">
        Subtle Button
      </Button>
    </>
  );
}
```

**Variants**: `primary`, `default`, `subtle`, `link`, `danger`, `warning`

### Spinner

```tsx
import { Spinner } from '@jira-starter/ui';

function LoadingComponent() {
  return <Spinner size="large" label="Loading data..." />;
}
```

**Sizes**: `xsmall`, `small`, `medium`, `large`, `xlarge`

### ErrorBoundary

```tsx
import { ErrorBoundary } from '@jira-starter/ui';

function App() {
  return (
    <ErrorBoundary
      fallback={(error) => <div>Error: {error.message}</div>}
      onError={(error) => console.error('Caught:', error)}
    >
      <MyComponent />
    </ErrorBoundary>
  );
}
```

### IssueCard

```tsx
import { IssueCard } from '@jira-starter/ui';
import { useIssue } from '@jira-starter/jira-api';

function IssuePanel({ issueKey }: { issueKey: string }) {
  const { data } = useIssue(issueKey);

  if (!data?.success) return null;

  return (
    <IssueCard
      issue={data.data}
      onClick={() => console.log('Issue clicked')}
      className="mb-4"
    />
  );
}
```

### StatusBadge

```tsx
import { StatusBadge } from '@jira-starter/ui';

function IssueStatus({ issue }: { issue: JiraIssue }) {
  return <StatusBadge status={issue.fields.status} />;
}
```

### UserAvatar

```tsx
import { UserAvatar } from '@jira-starter/ui';

function AssigneeInfo({ user }: { user: JiraUser }) {
  return (
    <>
      {/* Avatar only */}
      <UserAvatar user={user} size="medium" />

      {/* Avatar with name */}
      <UserAvatar user={user} size="large" showName />
    </>
  );
}
```

**Sizes**: `xsmall`, `small`, `medium`, `large`, `xlarge`, `xxlarge`

## Styling

### Tailwind CSS

Components use Tailwind CSS for custom styling. The framework includes:

- Atlassian brand colors
- JIRA status colors
- Priority colors

```tsx
import { IssueCard } from '@jira-starter/ui';

<IssueCard
  issue={issue}
  className="bg-gray-50 shadow-lg" // Custom Tailwind classes
/>
```

### Atlaskit Theme

Components automatically inherit Atlassian Design System theming for consistent JIRA integration.

## Accessibility

All components are built with accessibility in mind:

- Keyboard navigation support
- ARIA labels and roles
- Focus management
- Screen reader friendly

## Testing

```bash
pnpm test        # Run tests
pnpm test:watch  # Watch mode
pnpm type-check  # Type checking
```

## Dependencies

### Atlaskit Components
- `@atlaskit/button`
- `@atlaskit/spinner`
- `@atlaskit/lozenge`
- `@atlaskit/avatar`
- `@atlaskit/css-reset`

### Utilities
- `@jira-starter/utils` - Class name merging
- `@jira-starter/types` - Type definitions
- Tailwind CSS - Utility-first CSS

## Design Philosophy

1. **Composition over configuration**: Build complex UIs from simple components
2. **Atlaskit first**: Use Atlaskit components for consistency with JIRA
3. **Tailwind for custom**: Use Tailwind CSS for project-specific styling
4. **Type-safe**: Full TypeScript support with no `any` types
5. **Accessible**: WCAG 2.1 AA compliant
6. **Tested**: 90%+ test coverage with React Testing Library
