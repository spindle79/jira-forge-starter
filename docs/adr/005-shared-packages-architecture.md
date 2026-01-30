# ADR 005: Shared Packages Architecture

**Status**: Accepted

**Date**: 2026-01-30

**Deciders**: Development Team

## Context

We need to organize shared code in a way that:
- Eliminates code duplication across apps
- Provides clear separation of concerns
- Enables independent versioning and updates
- Maintains strict type safety
- Follows DRY (Don't Repeat Yourself) principles
- Makes code reusable and testable

The framework will have multiple Forge apps that need to share:
- TypeScript type definitions (JIRA entities, Forge types, common patterns)
- Utility functions (validation, formatting, async operations)
- Forge-specific utilities (storage, context, permissions)
- JIRA API clients and React hooks
- React UI components
- Build configurations (TypeScript, ESLint, Vitest, Tailwind)

## Decision

**We will organize shared code into focused, single-purpose packages following domain-driven design.**

### Package Architecture

```
packages/
├── types/              # @jira-starter/types
│   ├── common.ts       # Result<T>, ApiResponse<T>, etc.
│   ├── forge.ts        # ForgeContext, ForgeManifest, etc.
│   └── jira.ts         # JiraIssue, JiraProject, etc.
│
├── utils/              # @jira-starter/utils
│   ├── validation.ts   # Email, URL, JIRA key validation
│   ├── formatting.ts   # Truncate, capitalize, currency
│   ├── async.ts        # Delay, retry, timeout, debounce
│   └── cn.ts           # Tailwind class merging
│
├── forge-utils/        # @jira-starter/forge-utils
│   ├── storage.ts      # getFromStorage, setInStorage
│   ├── context.ts      # isValidContext, getUserId
│   └── permissions.ts  # Permission helpers
│
├── jira-api/           # @jira-starter/jira-api
│   ├── client/         # API client functions
│   │   ├── issues.ts   # getIssue, updateIssue, etc.
│   │   ├── projects.ts # getProject, getProjects, etc.
│   │   └── users.ts    # getUser, getCurrentUser, etc.
│   └── hooks/          # React hooks
│       ├── useIssue.ts # useIssue, useUpdateIssue, etc.
│       └── useProject.ts
│
├── ui/                 # @jira-starter/ui
│   └── components/     # React components
│       ├── Button/
│       ├── IssueCard/
│       ├── StatusBadge/
│       └── UserAvatar/
│
└── config/             # @jira-starter/config-*
    ├── typescript/     # TypeScript configs
    ├── eslint/         # ESLint configs
    ├── vitest/         # Vitest configs
    └── tailwind/       # Tailwind configs
```

### Package Naming Convention

All packages use the `@jira-starter/` namespace:
- `@jira-starter/types`
- `@jira-starter/utils`
- `@jira-starter/forge-utils`
- `@jira-starter/jira-api`
- `@jira-starter/ui`
- `@jira-starter/config-typescript`
- `@jira-starter/config-eslint`
- `@jira-starter/config-vitest`
- `@jira-starter/config-tailwind`

## Consequences

### Positive

1. **Single Source of Truth**
   - Types defined once in `@jira-starter/types`
   - Utilities written once in `@jira-starter/utils`
   - Components built once in `@jira-starter/ui`
   - No duplication across apps

2. **Clear Dependencies**
   ```
   apps/hello-world
     ├─> @jira-starter/ui
     │     ├─> @jira-starter/types
     │     └─> @jira-starter/utils
     ├─> @jira-starter/jira-api
     │     ├─> @jira-starter/types
     │     └─> @jira-starter/forge-utils
     └─> @jira-starter/forge-utils
           └─> @jira-starter/types
   ```

3. **Type Safety Across Packages**
   - TypeScript project references
   - Types flow through dependency chain
   - Compile errors catch breaking changes
   - IntelliSense works across packages

4. **Independent Testing**
   - Each package has its own tests
   - Packages can be tested in isolation
   - High coverage enforced per package
   - Mock dependencies as needed

5. **Reusability**
   - Code written once, used everywhere
   - Easy to extract to separate npm package
   - Can be used in non-Forge projects (utils, types)
   - Components portable across platforms

6. **Maintainability**
   - Clear package boundaries
   - Easy to find code (domain-based organization)
   - Changes isolated to relevant package
   - Refactoring within package boundary safe

7. **Versioning Flexibility**
   - Packages can version independently
   - Breaking changes isolated to package
   - Semver for each package
   - Apps control which versions to use

### Negative

1. **Overhead**
   - More package.json files to manage
   - More build configurations
   - More directories to navigate

2. **Build Complexity**
   - Must build dependencies before dependents
   - Circular dependencies must be avoided
   - Build order matters

3. **Import Paths**
   - Must use `@jira-starter/` prefix
   - Longer import statements
   - Cannot use relative paths across packages

4. **Initial Setup**
   - More upfront work to organize
   - Package boundaries require thought
   - Configuration for each package

### Mitigation

- **Turborepo** handles build orchestration automatically
- **pnpm workspaces** simplifies dependency management
- **Shared configs** reduce per-package configuration
- **Clear documentation** helps navigation
- **Consistent structure** across all packages

## Package Details

### @jira-starter/types

**Purpose**: Single source of truth for all TypeScript types.

**Contents**:
- `Result<T>` - Type-safe error handling pattern
- `ForgeContext` - Forge request context
- `JiraIssue`, `JiraProject`, `JiraUser` - JIRA entities
- `ApiResponse<T>`, `PaginatedResponse<T>` - API patterns

**Dependencies**: None (foundational package)

**Coverage**: Type instantiation tests

**Why Separate**:
- Types used by ALL packages
- No runtime code (types only)
- Can be shared with backend services
- Clear dependency: everyone depends on types

### @jira-starter/utils

**Purpose**: General-purpose utilities usable anywhere.

**Contents**:
- Validation (email, URL, JIRA keys)
- Formatting (truncate, capitalize, currency, dates)
- Async operations (delay, retry, timeout, debounce)
- Tailwind class merging (cn utility)

**Dependencies**: Only `@jira-starter/types`

**Coverage**: 100% required

**Why Separate**:
- Reusable across Forge and non-Forge projects
- Pure functions, easy to test
- No Forge-specific code
- Can be extracted to npm package

### @jira-starter/forge-utils

**Purpose**: Forge-specific utilities and abstractions.

**Contents**:
- Storage wrappers (Result pattern)
- Context helpers (getUserId, getCloudId)
- Permission utilities

**Dependencies**: `@jira-starter/types`, `@forge/api`

**Coverage**: 80% required

**Why Separate**:
- Forge-specific code isolated
- Abstracts Forge APIs
- Result pattern enforcement
- Clear Forge dependency boundary

### @jira-starter/jira-api

**Purpose**: Type-safe JIRA API client with React hooks.

**Contents**:
- Client functions (getIssue, updateIssue, etc.)
- React hooks (useIssue, useUpdateIssue, etc.)
- TanStack Query integration

**Dependencies**: `@jira-starter/types`, `@jira-starter/forge-utils`, `@forge/api`, `@tanstack/react-query`

**Coverage**: 80% required

**Why Separate**:
- Centralizes all JIRA API access
- Consistent error handling
- Shared caching strategy
- React hooks for data fetching

### @jira-starter/ui

**Purpose**: Shared React components and UI primitives.

**Contents**:
- Atlaskit wrappers (Button, Spinner)
- JIRA components (IssueCard, StatusBadge, UserAvatar)
- Utility components (ErrorBoundary)

**Dependencies**: `@jira-starter/types`, `@jira-starter/utils`, `@atlaskit/*`, `tailwindcss`

**Coverage**: 90% required

**Why Separate**:
- UI components reused across apps
- Consistent design system
- Accessibility built-in
- Can be previewed in Storybook (future)

### @jira-starter/config-*

**Purpose**: Shared configurations for tooling.

**Packages**:
- `config-typescript` - TypeScript configs
- `config-eslint` - ESLint configs
- `config-vitest` - Vitest configs
- `config-tailwind` - Tailwind configs

**Dependencies**: Minimal (only config tools)

**Why Separate**:
- Consistent tooling across packages
- Single place to update configs
- Can be versioned independently
- Easy to extend per package

## Alternatives Considered

### 1. Monolithic Shared Package

**Description**: Single `@jira-starter/shared` package with everything.

**Pros**:
- Simpler structure (one package)
- Easier to navigate
- Single version for everything

**Cons**:
- ❌ Poor separation of concerns
- ❌ Unclear dependencies
- ❌ Must import entire package
- ❌ Breaking changes affect everything
- ❌ Difficult to test in isolation
- ❌ Cannot version independently

**Verdict**: ❌ Rejected - Too coarse-grained

### 2. No Shared Packages

**Description**: Copy code between apps as needed.

**Pros**:
- Simple to understand
- No package management
- Each app independent

**Cons**:
- ❌ **Massive code duplication**
- ❌ Inconsistent implementations
- ❌ Difficult to update shared code
- ❌ Type definitions repeated
- ❌ Bug fixes must be applied multiple times

**Verdict**: ❌ Rejected - Violates DRY principles

### 3. Feature-Based Packages

**Description**: Organize by feature (auth, analytics, etc.)

**Example**:
```
packages/
├── auth/       # Authentication utilities
├── analytics/  # Analytics tracking
└── reporting/  # Report generation
```

**Pros**:
- Organized by domain
- Clear feature boundaries

**Cons**:
- ❌ Types scattered across packages
- ❌ Utilities duplicated
- ❌ Unclear where to put common code
- ❌ Poor fit for starter framework

**Verdict**: ❌ Rejected - Better for specific app architectures

### 4. Layer-Based with Sub-Packages

**Description**: Deeply nested package structure.

**Example**:
```
packages/
└── jira-starter/
    ├── types/
    ├── utils/
    └── ui/
```

**Pros**:
- Single parent package
- Clearer namespace

**Cons**:
- ❌ More complex structure
- ❌ Nested package.json files
- ❌ Harder to navigate
- ❌ Workspace configuration more complex

**Verdict**: ❌ Rejected - Flat structure is clearer

## Package Development Workflow

### Adding a New Package

1. Create directory in `packages/`
2. Add `package.json`:
   ```json
   {
     "name": "@jira-starter/new-package",
     "version": "0.1.0",
     "type": "module",
     "main": "./dist/index.js",
     "types": "./dist/index.d.ts",
     "dependencies": {
       "@jira-starter/types": "workspace:*"
     }
   }
   ```
3. Extend shared configs
4. Implement with TypeScript strict mode
5. Write comprehensive tests (80%+ coverage)
6. Add README with examples
7. Export from main index file

### Using a Package

```typescript
// In app or other package
import type { JiraIssue } from '@jira-starter/types';
import { truncate } from '@jira-starter/utils';
import { getIssue } from '@jira-starter/jira-api';
import { IssueCard } from '@jira-starter/ui';
```

### Versioning Strategy

Following Semantic Versioning (semver):
- **MAJOR**: Breaking API changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes

Packages version independently.

## Validation

### Success Criteria

- ✅ Zero code duplication across apps
- ✅ Clear package boundaries
- ✅ All packages meet coverage thresholds
- ✅ TypeScript compilation works across packages
- ✅ Turborepo builds in correct order
- ✅ Apps can easily consume packages
- ✅ Packages can be tested independently

### Dependency Graph

```
types (no deps)
  ↓
utils → types
  ↓
forge-utils → types, @forge/api
  ↓
jira-api → types, forge-utils, @forge/api, react-query
  ↓
ui → types, utils, @atlaskit/*, tailwindcss
  ↓
apps/* → ui, jira-api, forge-utils, types, utils
```

### Build Order

1. types (no dependencies)
2. utils (depends on types)
3. forge-utils (depends on types)
4. jira-api (depends on types, forge-utils)
5. ui (depends on types, utils)
6. apps/* (depends on all)

Turborepo handles this automatically with `dependsOn: ["^build"]`.

## References

- [Monorepo Best Practices](https://monorepo.tools/)
- [Package Design Principles](https://nodejs.org/api/packages.html)
- [TypeScript Project References](https://www.typescriptlang.org/docs/handbook/project-references.html)

## Future Considerations

- **Extract to npm**: Popular packages could be published
- **Plugin architecture**: Allow third-party packages
- **Code generation**: Generate packages from OpenAPI specs
- **Storybook**: Component documentation for UI package

## Revision History

- 2026-01-30: Initial decision - Accepted domain-driven shared package architecture
