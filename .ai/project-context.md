# Project Context

## Overview

JIRA Apps Starter Framework is a production-ready TypeScript monorepo for building Atlassian Forge apps for JIRA Cloud. It provides reusable patterns, shared packages, and comprehensive tooling for rapid development of high-quality JIRA applications.

## Monorepo Structure

```
achieveAiJira/
├── apps/                    # Forge applications
│   ├── hello-world/        # Example multi-module app
│   └── issue-panel-app/    # Example issue panel app
├── packages/               # Shared packages
│   ├── types/             # TypeScript type definitions
│   ├── utils/             # General utilities (100% coverage)
│   ├── forge-utils/       # Forge-specific utilities
│   ├── jira-api/          # JIRA API client + React hooks
│   ├── ui/                # React components (Atlaskit + Tailwind)
│   └── config/            # Shared configurations
│       ├── typescript/    # TypeScript configs
│       ├── eslint/        # ESLint configs
│       ├── vitest/        # Vitest configs
│       └── tailwind/      # Tailwind configs
├── docs/
│   └── adr/               # Architecture Decision Records
├── .ai/                   # AI documentation (THIS DIRECTORY)
└── .skills/               # AI-powered development skills
```

## Tech Stack (January 2026)

### Atlassian Platform
- **Forge 4.x** - JIRA Cloud app platform
- **@atlaskit/*** - Atlassian Design System components
- **JIRA REST API v3** - JIRA Cloud API

### Frontend
- **React 19** - UI library with Server Components
- **Vite 6** - Build tool for Custom UI
- **Tailwind CSS 4.1** - Utility-first CSS
- **TanStack Query v5** - Data fetching and caching
- **TypeScript 5.7+** - Strict type safety

### Backend (Forge)
- **Forge Resolver** - Backend functions
- **Forge Storage** - Persistent data storage
- **Forge Bridge** - Frontend-backend communication

### Tooling
- **Turborepo 2.x** - Monorepo build system with caching
- **pnpm 9.x** - Fast package manager
- **Vitest 3.x** - Unit testing (80%+ coverage)
- **React Testing Library 16.x** - Component testing
- **ESLint 9.x** - Linting with TypeScript support
- **Prettier 3.x** - Code formatting
- **Husky** - Git hooks
- **Commitlint** - Conventional commits

## Package Overview

### @jira-starter/types
Single source of truth for all TypeScript types:
- **Common types**: Result<T>, ApiResponse<T>, PaginatedResponse<T>
- **Forge types**: ForgeContext, ForgeManifest, ForgePermission
- **JIRA types**: JiraIssue, JiraProject, JiraUser, JiraStatus

### @jira-starter/utils
General utilities with 100% test coverage:
- **Validation**: email, URL, JIRA keys
- **Formatting**: truncate, currency, relative time, slugify
- **Async**: delay, retry, timeout, debounce, batch processing
- **Styling**: Tailwind class merging (cn utility)

### @jira-starter/forge-utils
Forge-specific utilities using Result pattern:
- **Storage**: get, set, delete, list, clear with type safety
- **Context**: validation, user/cloud scoping
- **Permissions**: validation, grouping, requirements

### @jira-starter/jira-api
Type-safe JIRA API client with React hooks:
- **Clients**: issues, projects, users (all return Result<T>)
- **Hooks**: useIssue, useIssues, useUpdateIssue, useProject, useUser
- **Features**: TanStack Query integration, automatic caching

### @jira-starter/ui
Shared React components:
- **Atlaskit wrappers**: Button, Spinner, Avatar, Lozenge
- **JIRA components**: IssueCard, StatusBadge, UserAvatar
- **Utilities**: ErrorBoundary
- **Styling**: Tailwind CSS + Atlassian Design System

### @jira-starter/config-*
Shared configurations for consistency:
- **typescript**: base, react, node configs
- **eslint**: base and react configs with hooks validation
- **vitest**: 80% coverage thresholds
- **tailwind**: Atlassian brand colors and design tokens

## Key Architectural Decisions

See [../docs/adr/](../docs/adr/) for detailed ADRs:

1. **Monorepo with Turborepo** - Code sharing, unified tooling, faster builds
2. **Forge Platform** - Official Atlassian platform, no hosting required
3. **Custom UI with React** - Full React ecosystem vs UI Kit limitations
4. **Result Pattern** - Type-safe error handling without exceptions
5. **TanStack Query** - Server state management with caching
6. **Strict TypeScript** - No `any` types, comprehensive type coverage

## Development Philosophy

### DRY (Don't Repeat Yourself)
- Single source of truth for types in `@jira-starter/types`
- Shared utilities in `@jira-starter/utils`
- Reusable UI components in `@jira-starter/ui`
- Shared configurations in `@jira-starter/config-*`
- **NEVER duplicate code across packages**

### Type Safety First
- Strict TypeScript mode enabled
- No `any` types allowed (use `unknown` if needed)
- Comprehensive type definitions for all JIRA entities
- Result<T> pattern for error handling

### Testing Requirements
- **Minimum 80% coverage** for all packages
- **100% coverage** for utility packages
- **90% coverage** for UI components
- Testing pyramid: 70% unit, 20% component, 10% integration

### Code Quality
- Conventional commits enforced
- Lint-staged on pre-commit
- ESLint + Prettier for consistency
- Comprehensive JSDoc with examples
- All public APIs documented

## Forge-Specific Patterns

### Manifest Structure
```yaml
modules:
  jira:issuePanel:
    - key: my-panel
      function: resolver-key
      resource: ui-resource

function:
  - key: resolver-key
    handler: index.resolverFunction

resources:
  - key: ui-resource
    path: static/panel

permissions:
  scopes:
    - read:jira-work
    - storage:app
```

### Storage Pattern
```typescript
import { getFromStorage, setInStorage } from '@jira-starter/forge-utils';

const result = await getFromStorage<UserSettings>('settings');
if (result.success) {
  console.log(result.data);
} else {
  console.error(result.error);
}
```

### Resolver Pattern
```typescript
import type { ForgeContext } from '@jira-starter/types';

export async function myResolver(req: {
  context: ForgeContext;
  payload: { issueKey: string };
}) {
  const { context, payload } = req;
  // Use Result pattern for operations
  const result = await getIssue(payload.issueKey);
  return result;
}
```

### Custom UI Pattern
```typescript
import { invoke, view } from '@forge/bridge';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useIssue } from '@jira-starter/jira-api';

// CRITICAL: Always set base: './' in vite.config.ts
```

## Common Workflows

### Adding a New Package
1. Create directory in `packages/`
2. Add `package.json` with workspace dependencies
3. Extend shared configs (`@jira-starter/config-*`)
4. Implement with TypeScript strict mode
5. Write comprehensive tests (80%+ coverage)
6. Add README with examples
7. Export from main index file

### Adding a New Component
1. Create component directory in `packages/ui/src/components/`
2. Write component with TypeScript props interface
3. Add comprehensive JSDoc with examples
4. Implement with Atlaskit components
5. Write tests with React Testing Library (90%+ coverage)
6. Export from package index
7. Document in package README

### Adding API Endpoints
1. Add client function in `packages/jira-api/src/client/`
2. Return `Result<T>` for type safety
3. Create React hook in `packages/jira-api/src/hooks/`
4. Use TanStack Query with proper cache keys
5. Write tests with mocked Forge API
6. Document with JSDoc examples

## Resources

- [Forge Documentation](https://developer.atlassian.com/platform/forge/)
- [JIRA REST API](https://developer.atlassian.com/cloud/jira/platform/rest/v3/)
- [Atlassian Design System](https://atlassian.design/)
- [TanStack Query](https://tanstack.com/query/latest)
- [Turborepo Docs](https://turbo.build/)
