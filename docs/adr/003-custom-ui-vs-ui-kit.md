# ADR 003: Custom UI vs UI Kit

**Status**: Accepted

**Date**: 2026-01-30

**Deciders**: Development Team

## Context

Forge provides two approaches for building user interfaces:

1. **Custom UI**: Full React applications with Vite, supporting the entire React ecosystem
2. **UI Kit**: Declarative Forge-specific components with limited flexibility

We need to choose which approach to use for the JIRA Apps Starter Framework. The decision impacts:
- Development experience and productivity
- UI flexibility and customization
- Access to third-party React libraries
- Build complexity and tooling
- Component reusability across apps
- Ability to match JIRA's design system

## Decision

**We will use Custom UI with React 19 and Vite as the default approach.**

UI Kit will be recommended only for:
- Quick prototypes and proof-of-concepts
- Simple internal tools with basic UI needs
- Developers unfamiliar with React

### Custom UI Technology Stack

- **React 19**: Latest React with Server Components support
- **Vite 6**: Fast build tool with HMR
- **Atlassian Design System (@atlaskit)**: Official JIRA components
- **Tailwind CSS 4.x**: Utility-first CSS for custom styling
- **TanStack Query v5**: Data fetching and caching
- **TypeScript 5.7+**: Strict type safety

### Configuration Pattern

```typescript
// vite.config.ts
export default defineConfig({
  plugins: [react()],
  base: './', // CRITICAL: Required for Forge
  build: {
    outDir: '../../static/module-name',
    emptyOutDir: true,
  },
});
```

## Consequences

### Positive

1. **Full React Ecosystem**
   - Access to any React library (TanStack Query, Zustand, etc.)
   - Use community components
   - Standard React patterns and hooks
   - Rich component libraries

2. **Design System Flexibility**
   - Full Atlassian Design System (@atlaskit) access
   - Tailwind CSS for custom styling
   - Complete control over styling
   - Can match JIRA's native UI perfectly

3. **Code Reusability**
   - Share components via `@jira-starter/ui`
   - Standard React component patterns
   - Works with existing React knowledge
   - Components portable to other platforms

4. **Developer Experience**
   - Familiar React development workflow
   - Hot Module Replacement (HMR) with Vite
   - Standard debugging tools (React DevTools)
   - TypeScript IntelliSense works perfectly

5. **Build Tooling**
   - Vite provides fast builds (<1 second)
   - Tree-shaking and code splitting
   - Modern ESM output
   - Optimized production builds

6. **Testing**
   - Standard React Testing Library
   - Jest/Vitest integration
   - Component snapshot testing
   - Same patterns across all packages

7. **Rich User Experiences**
   - Complex interactions possible
   - Animations and transitions
   - Third-party charting libraries
   - File uploads, drag-and-drop, etc.

### Negative

1. **Build Step Required**
   - Must run `pnpm build` before deploy
   - Build output must be committed or built in CI
   - More complex than UI Kit's zero-build approach

2. **Vite Configuration**
   - **CRITICAL**: Must set `base: './'` (easy to forget)
   - Non-standard Vite config for Forge
   - Can break app if configured incorrectly

3. **Bundle Size**
   - Larger bundles than UI Kit
   - React + dependencies increase load time
   - Must optimize for performance

4. **Learning Curve**
   - Requires React knowledge
   - Understanding of build tools
   - More complex than UI Kit

5. **Debugging Complexity**
   - Source maps required for debugging
   - Build issues can be opaque
   - More moving parts

### Mitigation

- **Shared Vite config** in `@jira-starter/config`
- **Build validation** in CI/CD pipeline
- **Documentation** emphasizes `base: './'` requirement
- **Example apps** demonstrate correct patterns
- **Vitest setup** makes testing straightforward

## Alternatives Considered

### 1. Forge UI Kit

**Description**: Use Forge's declarative UI Kit components.

**Example**:
```javascript
import { Text, Button } from '@forge/ui';

export default () => (
  <Fragment>
    <Text>Hello World</Text>
    <Button>Click Me</Button>
  </Fragment>
);
```

**Pros**:
- ✅ No build step required
- ✅ Simpler development model
- ✅ Faster to prototype
- ✅ Smaller bundle size
- ✅ Declarative API

**Cons**:
- ❌ **Limited component set** (no rich UI libraries)
- ❌ **No custom styling** (cannot use Tailwind)
- ❌ **No React ecosystem** (no TanStack Query, Zustand, etc.)
- ❌ **Limited interactivity** (basic event handling only)
- ❌ **Not standard React** (different patterns)
- ❌ **Cannot share components** across platforms
- ❌ **Poor for complex UIs** (dashboards, charts, etc.)

**Verdict**: ❌ Rejected for default - Too limiting for production apps

**When to Use UI Kit**:
- ✅ Quick prototypes
- ✅ Simple configuration pages
- ✅ Internal tools with basic needs
- ✅ Developers new to React

### 2. Hybrid Approach

**Description**: Use UI Kit for simple modules, Custom UI for complex ones.

**Pros**:
- Best of both worlds
- Simpler for basic modules
- Powerful for complex modules

**Cons**:
- ❌ Two different development patterns
- ❌ Inconsistent developer experience
- ❌ Cannot share components between approaches
- ❌ More complex to document and teach
- ❌ Cognitive overhead for developers

**Verdict**: ❌ Rejected - Consistency is more valuable

### 3. Pure Atlaskit (No Tailwind)

**Description**: Use Custom UI but only Atlaskit components without Tailwind.

**Pros**:
- Official Atlassian components
- Matches JIRA exactly
- Smaller bundle size

**Cons**:
- ❌ Less flexibility for custom designs
- ❌ Verbose className composition
- ❌ Limited utility classes
- ❌ Cannot quickly prototype layouts

**Verdict**: ❌ Rejected - Tailwind adds valuable flexibility

**Decision**: Combine Atlaskit + Tailwind for best of both worlds

### 4. Alternative Build Tools (webpack, esbuild)

**Description**: Use webpack or esbuild instead of Vite.

**Pros**:
- Mature tooling (webpack)
- Fast builds (esbuild)

**Cons (webpack)**:
- ❌ Slower builds than Vite
- ❌ More complex configuration
- ❌ No HMR out of the box

**Cons (esbuild)**:
- ❌ Less mature plugin ecosystem
- ❌ No dev server built-in
- ❌ More manual configuration

**Verdict**: ❌ Rejected - Vite provides best DX with fast builds and HMR

## Implementation

### Project Structure

```
apps/hello-world/
├── src/
│   ├── index.ts                    # Resolvers
│   └── frontend/
│       └── issue-panel/
│           ├── index.html          # Entry HTML
│           ├── vite.config.ts      # Vite config
│           ├── package.json        # Dependencies
│           └── src/
│               ├── index.tsx       # React entry point
│               └── App.tsx         # Root component
└── static/
    └── issue-panel/                # Built output
        ├── index.html
        └── assets/
```

### Vite Configuration

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './', // CRITICAL: Must be relative for Forge
  build: {
    outDir: '../../static/issue-panel',
    emptyOutDir: true,
  },
});
```

### Entry Point Pattern

```tsx
// src/index.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App } from './App';
import '@jira-starter/ui/styles';

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>
);
```

### Component Pattern

```tsx
// src/App.tsx
import { useState, useEffect } from 'react';
import { invoke, view } from '@forge/bridge';
import { IssueCard, Spinner } from '@jira-starter/ui';
import { useIssue } from '@jira-starter/jira-api';

export function App() {
  const [issueKey, setIssueKey] = useState('');

  useEffect(() => {
    view.getContext().then((ctx) => setIssueKey(ctx.extension.issue.key));
  }, []);

  const { data, isLoading } = useIssue(issueKey);

  if (isLoading) return <Spinner />;
  if (!data?.success) return <div>Error loading issue</div>;

  return <IssueCard issue={data.data} />;
}
```

## Validation

### Success Criteria

- ✅ Full React ecosystem available
- ✅ Atlaskit components work correctly
- ✅ Tailwind CSS styling works
- ✅ TanStack Query for data fetching
- ✅ Fast builds with Vite (<1 second incremental)
- ✅ HMR works during development
- ✅ Components shareable via `@jira-starter/ui`
- ✅ Testing with React Testing Library
- ✅ TypeScript strict mode enforced

### Performance Metrics

- **Development build**: < 1 second
- **Production build**: < 5 seconds
- **Bundle size**: < 200KB (gzipped)
- **First Contentful Paint**: < 1 second
- **Time to Interactive**: < 2 seconds

### Build Process

```bash
# Development
cd src/frontend/issue-panel
pnpm dev  # Vite dev server with HMR

# Production
pnpm build  # Outputs to static/issue-panel/
```

## When to Use UI Kit

Despite choosing Custom UI as default, UI Kit is appropriate for:

### 1. Quick Prototypes

Build proof-of-concept in minutes:

```javascript
import { Text, Button } from '@forge/ui';

export default () => (
  <Fragment>
    <Text>Prototype Panel</Text>
    <Button>Test Action</Button>
  </Fragment>
);
```

### 2. Simple Configuration Pages

Admin pages with basic forms:

```javascript
import { Form, TextField, CheckboxGroup } from '@forge/ui';

export default () => (
  <Form onSubmit={handleSubmit}>
    <TextField name="apiKey" label="API Key" />
    <CheckboxGroup name="features" label="Enable Features" />
  </Form>
);
```

### 3. Internal Tools

Basic utilities for team use:

```javascript
import { Table, Tag } from '@forge/ui';

export default () => (
  <Table>
    <Row>
      <Cell><Tag>Status</Tag></Cell>
      <Cell><Text>Active</Text></Cell>
    </Row>
  </Table>
);
```

## Migration Strategy

### From UI Kit to Custom UI

If a UI Kit module outgrows its limitations:

1. Create Custom UI directory structure
2. Port components to React
3. Add Vite configuration
4. Update manifest to use resource
5. Build and test
6. Deploy

### From Custom UI to UI Kit

Not recommended, but possible:

1. Simplify UI to basic components
2. Remove React-specific code
3. Convert to UI Kit components
4. Update manifest
5. Remove build step

## References

- [Forge Custom UI](https://developer.atlassian.com/platform/forge/custom-ui/)
- [Forge UI Kit](https://developer.atlassian.com/platform/forge/ui-kit/)
- [Atlassian Design System](https://atlassian.design/)
- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)

## Future Considerations

- Monitor Forge UI Kit improvements
- Evaluate React Server Components with Forge
- Consider Remix or Next.js if Forge supports them
- Watch for Forge native component library

## Revision History

- 2026-01-30: Initial decision - Accepted Custom UI as default, UI Kit for simple cases
