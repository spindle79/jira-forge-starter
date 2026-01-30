# ADR 001: Monorepo with Turborepo

**Status**: Accepted

**Date**: 2026-01-30

**Deciders**: Development Team

## Context

We need to organize multiple Forge applications and shared packages in a way that enables:
- Code sharing across applications
- Unified tooling and build processes
- Consistent development experience
- Fast, efficient builds with caching
- Independent versioning of packages
- Ability to work on multiple apps simultaneously

The JIRA Apps Starter Framework will contain:
- Multiple Forge applications (hello-world, issue-panel-app, etc.)
- Shared packages (types, utils, forge-utils, jira-api, ui)
- Configuration packages (typescript, eslint, vitest, tailwind)
- Development tools and documentation

## Decision

**We will use a monorepo architecture powered by Turborepo and pnpm workspaces.**

### Monorepo Structure

```
achieveAiJira/
├── apps/                    # Forge applications
│   ├── hello-world/
│   └── issue-panel-app/
├── packages/                # Shared packages
│   ├── types/
│   ├── utils/
│   ├── forge-utils/
│   ├── jira-api/
│   ├── ui/
│   └── config/
│       ├── typescript/
│       ├── eslint/
│       ├── vitest/
│       └── tailwind/
├── turbo.json              # Turborepo pipeline
├── pnpm-workspace.yaml     # Workspace configuration
└── package.json            # Root package
```

### Key Technologies

- **Turborepo 2.x**: Build orchestration and caching
- **pnpm 9.x**: Fast, efficient package manager with workspaces
- **Workspace Protocol**: Internal package dependencies using `workspace:*`

### Turbo Pipeline

```json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", "build/**", "static/**"]
    },
    "test": {
      "dependsOn": ["^build"],
      "outputs": ["coverage/**"]
    },
    "lint": {},
    "type-check": {
      "dependsOn": ["^build"]
    }
  }
}
```

## Consequences

### Positive

1. **Code Sharing**
   - Single source of truth for types in `@jira-starter/types`
   - Shared utilities available to all apps via `@jira-starter/utils`
   - UI components reusable across apps via `@jira-starter/ui`
   - No code duplication

2. **Unified Tooling**
   - Single ESLint, Prettier, TypeScript configuration
   - Consistent build tools across all packages
   - Shared Vitest configuration for testing
   - One set of dependencies to manage

3. **Fast Builds**
   - Turborepo caches build outputs
   - Only rebuilds changed packages and dependents
   - Parallel execution of independent tasks
   - Remote caching possible for teams

4. **Developer Experience**
   - Run all tests with single command: `pnpm test`
   - Build all packages: `pnpm build`
   - Work on multiple apps simultaneously
   - Hot reload works across package boundaries

5. **Type Safety**
   - TypeScript project references ensure correctness
   - Changes to shared types immediately reflected
   - Compile-time errors for breaking changes

6. **Dependency Management**
   - pnpm ensures consistent versions across packages
   - Workspace protocol prevents version mismatches
   - Fast installs with content-addressable storage
   - Reduced disk space usage

### Negative

1. **Complexity**
   - Initial setup is more complex than single app
   - Requires understanding of workspaces and Turborepo
   - Learning curve for new developers

2. **Build Coordination**
   - Must build dependencies before dependents
   - Circular dependencies must be avoided
   - Build failures can affect multiple packages

3. **Tooling Integration**
   - Some tools may not understand monorepo structure
   - IDE configuration may be more complex
   - Debugging across packages can be challenging

### Mitigation

- **Comprehensive documentation** in `.ai/` directory
- **Example apps** demonstrating patterns
- **Clear package boundaries** with explicit exports
- **Automated CI/CD** catches build issues early
- **Turborepo caching** makes iterative builds fast

## Alternatives Considered

### 1. Separate Repositories (Polyrepo)

**Description**: Each app and package in its own repository.

**Pros**:
- Simple structure per repository
- Independent versioning and deployment
- Clear ownership boundaries

**Cons**:
- Code duplication across repositories
- Complex dependency management
- Difficult to make cross-cutting changes
- Inconsistent tooling and standards
- Poor developer experience when working across repos

**Verdict**: ❌ Rejected - Too much overhead for code sharing

### 2. Nx Monorepo

**Description**: Use Nx instead of Turborepo.

**Pros**:
- Powerful graph-based task orchestration
- Excellent plugin ecosystem
- Built-in code generation
- Strong Angular/React support

**Cons**:
- More opinionated and complex
- Larger learning curve
- Heavier configuration
- Overkill for our needs

**Verdict**: ❌ Rejected - Turborepo is simpler and sufficient

### 3. Lerna

**Description**: Use Lerna for monorepo management.

**Pros**:
- Mature and well-established
- Good for npm package publishing
- Flexible configuration

**Cons**:
- No built-in caching (requires Nx or Turborepo)
- Slower builds
- Less active development
- Limited optimizations

**Verdict**: ❌ Rejected - Turborepo provides better performance

### 4. pnpm Workspaces Only

**Description**: Use pnpm workspaces without Turborepo.

**Pros**:
- Simpler setup
- No additional tooling
- Good dependency management

**Cons**:
- No build caching
- No task orchestration
- Slower builds
- Manual dependency ordering

**Verdict**: ❌ Rejected - Lacks critical build optimizations

## Implementation

### Workspace Configuration

```yaml
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'
  - 'packages/config/*'
```

### Internal Dependencies

Packages reference each other using workspace protocol:

```json
{
  "dependencies": {
    "@jira-starter/types": "workspace:*",
    "@jira-starter/utils": "workspace:*"
  }
}
```

### Scripts

Root package.json provides convenient scripts:

```json
{
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint",
    "type-check": "turbo run type-check"
  }
}
```

## Validation

### Success Criteria

- ✅ All packages build successfully
- ✅ Tests run across all packages
- ✅ Type checking works with project references
- ✅ Turborepo caching provides 10x+ speedup on rebuilds
- ✅ Developers can work on multiple apps simultaneously
- ✅ Code changes in shared packages reflect immediately
- ✅ CI/CD pipeline completes in < 5 minutes

### Metrics

- **Initial build time**: ~60 seconds (all packages)
- **Cached build time**: ~2 seconds (no changes)
- **Test execution**: ~30 seconds (all packages)
- **Install time**: ~15 seconds (with pnpm)

## References

- [Turborepo Documentation](https://turbo.build/)
- [pnpm Workspaces](https://pnpm.io/workspaces)
- [Monorepo Tools Comparison](https://monorepo.tools/)

## Revision History

- 2026-01-30: Initial decision - Accepted monorepo with Turborepo
