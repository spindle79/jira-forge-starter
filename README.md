# JIRA Apps Starter Framework

Production-ready TypeScript monorepo for building Atlassian Forge apps for JIRA Cloud. Provides reusable patterns, shared packages, and comprehensive tooling for rapid development of high-quality JIRA applications.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7+-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://reactjs.org/)
[![Forge](https://img.shields.io/badge/Forge-4.x-blue.svg)](https://developer.atlassian.com/platform/forge/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

> **At a glance** — A Turborepo + pnpm monorepo for shipping Atlassian Forge apps to Jira Cloud. Comes with two example apps (`my-first-app`, `letter-picker`), a stack of shared packages (`@jira-starter/jira-api`, `ui`, `forge-utils`, `utils`, `types`, `config`), and an **AI-first developer workflow** (`.skills/`, `.ai/` context, slash commands like `/create-forge-app` and `/add-app-feature`).
>
> **What this repo demonstrates**
>
> - **Forge done right** — ID placeholders, manifest patterns, deploy/tunnel/install scripts, and a working issue-panel example you can deploy in minutes
> - **Monorepo discipline** — shared `@jira-starter/*` packages so multiple apps don't reimplement Jira API calls, storage helpers, validation, or UI
> - **AI-assisted development as a first-class concern** — slash-command skills (`/create-forge-app`, `/add-app-feature`) backed by detailed workflow guides, so AI agents and humans follow the same patterns
> - **Type-safe Jira API access** — strict TS + Result-pattern error handling against the Jira REST API
> - **Quality-first DX** — Husky + commitlint + lint-staged, Vitest, ESLint 9, Prettier, no `any` types
>
> **Quickstart**
>
> ```bash
> pnpm install
> nvm use                                  # Node 22.12 for Forge
> forge login
> cd apps/my-first-app && forge register   # populates manifest.yml app id
> forge deploy
> forge install --site your-site.atlassian.net
> ```
>
> See **[GETTING-STARTED.md](GETTING-STARTED.md)** for the full walkthrough.

---

## Features

- 🚀 **Production Ready** - Battle-tested patterns and best practices
- 📦 **Monorepo Architecture** - Turborepo + pnpm for fast, efficient builds
- 🎨 **Modern UI** - React 19 + Atlassian Design System + Tailwind CSS 4.x
- 🔒 **Type Safe** - TypeScript 5.7+ strict mode, no `any` types
- 🧪 **Comprehensive Testing** - 80%+ coverage with Vitest
- 🤖 **AI-Assisted Development** - Complete AI documentation and skills system
- ⚡ **Fast Builds** - Turborepo caching provides 10x+ speedup
- 📚 **Well Documented** - ADRs, guides, and inline documentation

## Tech Stack

### Core Platform
- **Atlassian Forge 4.x** - Serverless JIRA app platform
- **React 19** - UI library with modern features
- **TypeScript 5.7+** - Strict type safety throughout
- **Vite 6** - Lightning-fast build tool

### Frontend
- **Atlassian Design System (@atlaskit)** - Official JIRA components
- **Tailwind CSS 4.1** - Utility-first CSS framework
- **TanStack Query v5** - Powerful data fetching and caching
- **Zustand 5.x** - Lightweight state management

### Monorepo & Tooling
- **Turborepo 2.x** - High-performance build system
- **pnpm 9.x** - Fast, efficient package manager
- **Vitest 3.x** - Next-gen testing framework
- **ESLint 9.x** - Code quality and consistency
- **Prettier 3.x** - Code formatting

### Testing
- **React Testing Library 16.x** - Component testing
- **v8** - Code coverage
- **happy-dom** - Fast DOM environment

## Quick Start

### Prerequisites

- **Node.js 20+** - [Download](https://nodejs.org/)
- **pnpm 9.15.9+** - Install: `npm install -g pnpm@9.15.9`
- **Forge CLI** - Install: `npm install -g @forge/cli`
- **JIRA Cloud site** - For testing apps

### Installation

```bash
# Clone repository
git clone https://github.com/your-org/achieveAiJira.git
cd achieveAiJira

# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run tests
pnpm test
```

### Development Workflow

```bash
# Start development mode (runs all apps)
pnpm dev

# Run specific package tests
cd packages/utils
pnpm test:watch

# Lint code
pnpm lint

# Type check
pnpm type-check

# Format code
pnpm format
```

### Deploying Your First App

```bash
# Navigate to app
cd apps/hello-world

# Login to Forge
forge login

# Register app (first time only)
forge register

# Build frontend
cd src/frontend/issue-panel
pnpm build

# Deploy to Forge
cd ../../..
forge deploy

# Install on JIRA site
forge install --site your-site.atlassian.net

# Start tunnel for development
forge tunnel
```

Visit any JIRA issue to see your app in action!

## Project Structure

```
achieveAiJira/
├── apps/                    # Forge applications
│   ├── hello-world/         # Example multi-module app
│   └── issue-panel-app/     # Example issue panel app
│
├── packages/                # Shared packages
│   ├── types/               # TypeScript type definitions
│   ├── utils/               # General utilities (100% coverage)
│   ├── forge-utils/         # Forge-specific utilities
│   ├── jira-api/            # JIRA API client + React hooks
│   ├── ui/                  # React components (90% coverage)
│   └── config/              # Shared configurations
│       ├── typescript/      # TypeScript configs
│       ├── eslint/          # ESLint configs
│       ├── vitest/          # Vitest configs
│       └── tailwind/        # Tailwind configs
│
├── docs/
│   └── adr/                 # Architecture Decision Records
│
├── .ai/                     # AI documentation
│   ├── project-context.md   # Project overview
│   ├── coding-standards.md  # Development standards
│   ├── testing-guide.md     # Testing strategies
│   ├── forge-guide.md       # Forge platform guide
│   └── workflows/           # Step-by-step workflows
│
├── .skills/                 # AI-powered development skills
│   └── README.md            # Skills registry
│
├── turbo.json               # Turborepo configuration
├── pnpm-workspace.yaml      # Workspace configuration
└── package.json             # Root package
```

## Package Overview

### [@jira-starter/types](packages/types)
Single source of truth for TypeScript types:
- `Result<T>` - Type-safe error handling pattern
- `ForgeContext` - Forge request context
- `JiraIssue`, `JiraProject`, `JiraUser` - JIRA entities
- `ApiResponse<T>`, `PaginatedResponse<T>` - API patterns

```typescript
import type { JiraIssue, Result } from '@jira-starter/types';
```

### [@jira-starter/utils](packages/utils)
General utilities with 100% test coverage:
- **Validation**: `isValidEmail`, `isValidUrl`, `isValidJiraKey`
- **Formatting**: `truncate`, `capitalize`, `formatCurrency`, `formatRelativeTime`
- **Async**: `delay`, `retry`, `timeout`, `debounce`, `batchProcess`
- **Styling**: `cn` - Tailwind class merging

```typescript
import { truncate, retry, cn } from '@jira-starter/utils';
```

### [@jira-starter/forge-utils](packages/forge-utils)
Forge-specific utilities using Result pattern:
- **Storage**: `getFromStorage`, `setInStorage`, `deleteFromStorage`
- **Context**: `getUserScopedKey`, `getCloudScopedKey`, `isValidContext`
- **Permissions**: Permission validation and helpers

```typescript
import { getFromStorage, getUserScopedKey } from '@jira-starter/forge-utils';

const result = await getFromStorage<UserSettings>('settings');
if (result.success) {
  console.log(result.data);
}
```

### [@jira-starter/jira-api](packages/jira-api)
Type-safe JIRA API client with React hooks:
- **Clients**: `getIssue`, `updateIssue`, `searchIssues`, `getProject`, `getUser`
- **Hooks**: `useIssue`, `useUpdateIssue`, `useProject`, `useUser`
- **Features**: TanStack Query integration, automatic caching, Result pattern

```typescript
import { useIssue, useUpdateIssue } from '@jira-starter/jira-api';

function IssuePanel({ issueKey }) {
  const { data, isLoading } = useIssue(issueKey);
  const { mutate: updateIssue } = useUpdateIssue();

  if (isLoading) return <Spinner />;
  if (!data?.success) return <div>Error</div>;

  return <IssueCard issue={data.data} />;
}
```

### [@jira-starter/ui](packages/ui)
Shared React components with 90% test coverage:
- **Atlaskit Wrappers**: `Button`, `Spinner`, `Avatar`, `Lozenge`
- **JIRA Components**: `IssueCard`, `StatusBadge`, `UserAvatar`
- **Utilities**: `ErrorBoundary`
- **Styling**: Tailwind CSS + Atlassian Design System

```typescript
import { Button, IssueCard, StatusBadge } from '@jira-starter/ui';
import '@jira-starter/ui/styles';
```

### [@jira-starter/config-*](packages/config)
Shared configurations for consistency:
- **typescript**: Base, React, and Node configs
- **eslint**: Base and React configs with strict rules
- **vitest**: 80% coverage thresholds
- **tailwind**: Atlassian brand colors and design tokens

## Development Workflows

### Adding a New Forge Module

See [Workflow: Adding a Forge Module](.ai/workflows/adding-forge-module.md)

```bash
# Quick command (using AI skill)
/add-forge-module issue-panel analytics-panel
```

**Steps**:
1. Update `manifest.yml`
2. Create resolver function
3. Create Custom UI with Vite
4. Build and deploy

### Adding a UI Component

See [Workflow: Adding a Component](.ai/workflows/adding-component.md)

```bash
# Quick command (using AI skill)
/add-component CommentCard
```

**Steps**:
1. Create component directory in `packages/ui/`
2. Implement with Atlaskit + Tailwind
3. Write comprehensive tests (90%+ coverage)
4. Export from package index

### Adding a JIRA API Endpoint

See [Workflow: Creating API Client](.ai/workflows/creating-api-client.md)

**Steps**:
1. Add types to `@jira-starter/types`
2. Create client function with Result pattern
3. Create React hook with TanStack Query
4. Write tests for both client and hook

### Deploying an App

See [Workflow: Deploying an App](.ai/workflows/deploying-app.md)

```bash
# Development
forge tunnel

# Staging
forge deploy --environment staging

# Production
forge deploy --environment production
```

## Testing

### Running Tests

```bash
# All tests
pnpm test

# With coverage
pnpm test:coverage

# Watch mode
pnpm test:watch

# Specific package
cd packages/utils && pnpm test
```

### Coverage Thresholds

| Package | Coverage |
|---------|----------|
| utils | 100% |
| ui | 90% |
| forge-utils | 80% |
| jira-api | 80% |
| apps | 80% |

### Testing Approach

Following the **testing pyramid**:
- **70% Unit Tests** - Fast, isolated function tests
- **20% Component Tests** - React component behavior
- **10% Integration Tests** - Manual Forge testing in JIRA

See [Testing Guide](.ai/testing-guide.md) for details.

## Code Quality

### Linting

```bash
# Run ESLint
pnpm lint

# Auto-fix issues
pnpm lint:fix
```

**Rules**:
- No `any` types (enforced as error)
- Consistent type imports
- React hooks validation
- Accessibility checks

### Type Checking

```bash
# Type check all packages
pnpm type-check
```

**Standards**:
- Strict TypeScript mode
- No unchecked indexed access
- No unused locals or parameters
- Explicit return types

### Formatting

```bash
# Format with Prettier
pnpm format
```

Runs automatically via git hooks on commit.

### Commit Convention

Using **Conventional Commits**:

```
type(scope): subject

feat(ui): add CommentCard component
fix(jira-api): handle null issue assignee
docs(readme): update installation steps
test(utils): add tests for retry function
```

Enforced via Commitlint.

## AI-Assisted Development

This framework includes comprehensive AI documentation and skills for rapid development.

### AI Documentation (`.ai/`)

- **[Project Context](.ai/project-context.md)** - Complete project overview
- **[Coding Standards](.ai/coding-standards.md)** - Development standards and patterns
- **[Testing Guide](.ai/testing-guide.md)** - Testing strategies and examples
- **[Forge Guide](.ai/forge-guide.md)** - Forge platform patterns and best practices

### AI Skills (`.skills/`)

Invoke AI skills for common tasks:

- `/add-forge-module` - Create new Forge module
- `/add-component` - Create React component
- `/add-test` - Add comprehensive tests
- `/deploy-app` - Deploy to Forge

See [Skills README](.skills/README.md) for details.

## Architecture Decisions

Key architectural decisions are documented in ADRs:

- [ADR-001: Monorepo with Turborepo](docs/adr/001-monorepo-with-turborepo.md)
- [ADR-002: Forge Platform Choice](docs/adr/002-forge-platform-choice.md)
- [ADR-003: Custom UI vs UI Kit](docs/adr/003-custom-ui-vs-ui-kit.md)
- [ADR-004: Testing Strategy](docs/adr/004-testing-strategy.md)
- [ADR-005: Shared Packages Architecture](docs/adr/005-shared-packages-architecture.md)

## Development Philosophy

### DRY (Don't Repeat Yourself)

- **Single source of truth** for types in `@jira-starter/types`
- **Shared utilities** in `@jira-starter/utils`
- **Reusable components** in `@jira-starter/ui`
- **Never duplicate code** across packages

### Type Safety First

- **Strict TypeScript** mode enabled everywhere
- **No `any` types** allowed (use `unknown` if needed)
- **Result<T> pattern** for error handling
- **Comprehensive type definitions** for all JIRA entities

### Testing Requirements

- **Minimum 80% coverage** for all packages
- **100% coverage** for utility packages
- **90% coverage** for UI components
- **Testing pyramid**: 70% unit, 20% component, 10% integration

### Code Quality

- **Conventional commits** enforced via git hooks
- **ESLint + Prettier** for consistency
- **Comprehensive JSDoc** with examples
- **All public APIs** documented

## Performance

### Build Performance

- **Initial build**: ~60 seconds (all packages)
- **Cached build**: ~2 seconds (no changes)
- **Test execution**: ~30 seconds (all packages)
- **Install time**: ~15 seconds (with pnpm)

### Runtime Performance

- **Cold start**: < 2 seconds
- **Warm request**: < 500ms
- **UI load time**: < 1 second
- **Storage operations**: < 200ms

## Common Patterns

### Result Pattern

Type-safe error handling without exceptions:

```typescript
import type { Result } from '@jira-starter/types';

async function getUser(id: string): Promise<Result<User>> {
  try {
    const user = await fetchUser(id);
    return { success: true, data: user };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

// Usage
const result = await getUser('123');
if (result.success) {
  console.log(result.data.name);
} else {
  console.error(result.error.message);
}
```

### Forge Storage Pattern

Always use forge-utils wrappers:

```typescript
import { getFromStorage, setInStorage, getUserScopedKey } from '@jira-starter/forge-utils';

// Type-safe storage with Result pattern
const result = await getFromStorage<UserSettings>('settings');
if (result.success) {
  const settings = result.data;
}

// User-scoped storage
const key = getUserScopedKey(context, 'preferences');
await setInStorage(key, userPreferences);
```

### Custom UI Pattern

Standard React app with Forge Bridge:

```typescript
import { invoke, view } from '@forge/bridge';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// CRITICAL: Always set base: './' in vite.config.ts
export default defineConfig({
  plugins: [react()],
  base: './',  // Required for Forge
  build: {
    outDir: '../../static/panel',
    emptyOutDir: true,
  },
});
```

## Troubleshooting

### Build Fails

**Problem**: `pnpm build` fails

**Solutions**:
1. Clear Turbo cache: `pnpm turbo clean`
2. Remove node_modules: `pnpm clean && pnpm install`
3. Check TypeScript errors: `pnpm type-check`

### Tests Fail

**Problem**: Tests failing locally

**Solutions**:
1. Update snapshots: `pnpm test -- -u`
2. Check coverage: `pnpm test:coverage`
3. Clear test cache: `pnpm vitest run --clearCache`

### Forge Module Not Appearing

**Problem**: Module doesn't show in JIRA

**Solutions**:
1. Validate manifest: `forge lint`
2. Rebuild frontend: `cd src/frontend && pnpm build`
3. Redeploy: `forge deploy`
4. Upgrade installation: `forge install --upgrade`

### Vite Base Path Issue

**Problem**: Custom UI shows blank page

**Solutions**:
1. Check `base: './'` in `vite.config.ts`
2. Verify build output in `static/` directory
3. Check browser console for errors

## CI/CD

### GitHub Actions

Automated CI/CD pipeline runs on every push:

```yaml
jobs:
  - lint (ESLint + Prettier)
  - type-check (TypeScript)
  - test (Vitest with coverage)
  - build (All packages)
```

All checks must pass before merging.

### Pre-commit Hooks

Husky runs checks before commit:
- `lint-staged` - Lint and format changed files
- `commitlint` - Validate commit message format

## Contributing

### Development Process

1. Create feature branch: `git checkout -b feat/my-feature`
2. Make changes following coding standards
3. Write tests (meet coverage thresholds)
4. Run quality checks: `pnpm lint && pnpm type-check && pnpm test`
5. Commit with conventional commit message
6. Push and create pull request

### Code Review Checklist

- [ ] Tests written and passing
- [ ] Coverage thresholds met
- [ ] TypeScript strict mode passes
- [ ] ESLint passes with no warnings
- [ ] Code follows DRY principles
- [ ] JSDoc added to public APIs
- [ ] README updated if needed

## Resources

### Atlassian Documentation

- [Forge Documentation](https://developer.atlassian.com/platform/forge/)
- [JIRA REST API v3](https://developer.atlassian.com/cloud/jira/platform/rest/v3/)
- [Atlassian Design System](https://atlassian.design/)

### Framework Documentation

- [Project Context](.ai/project-context.md)
- [Coding Standards](.ai/coding-standards.md)
- [Testing Guide](.ai/testing-guide.md)
- [Forge Guide](.ai/forge-guide.md)

### Build Tools

- [Turborepo Docs](https://turbo.build/)
- [pnpm Docs](https://pnpm.io/)
- [Vitest Docs](https://vitest.dev/)
- [Vite Docs](https://vitejs.dev/)

### React Ecosystem

- [React Documentation](https://react.dev/)
- [TanStack Query](https://tanstack.com/query/latest)
- [Tailwind CSS](https://tailwindcss.com/)

## License

MIT License - see [LICENSE](LICENSE) for details.

## Support

- **Issues**: [GitHub Issues](https://github.com/your-org/achieveAiJira/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-org/achieveAiJira/discussions)
- **Documentation**: See `.ai/` directory

---

**Built with ❤️ for the Atlassian Forge community**
