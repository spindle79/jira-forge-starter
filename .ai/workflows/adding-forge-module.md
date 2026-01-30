# Workflow: Adding a Forge Module

Step-by-step guide for adding a new module (issue panel, global page, etc.) to an existing Forge app.

## Prerequisites

- Forge app already created in `apps/` directory
- Forge CLI installed and logged in
- Understanding of desired module type

## Module Types Overview

| Module Type | Description | Common Use Cases |
|------------|-------------|------------------|
| `jira:issuePanel` | Panel in issue sidebar | Issue analytics, related data, quick actions |
| `jira:globalPage` | Standalone page | Dashboards, reports, admin tools |
| `jira:projectPage` | Project sidebar page | Project settings, project analytics |
| `jira:adminPage` | Admin settings page | App configuration, integration setup |
| `webtrigger` | HTTP webhook endpoint | External integrations, webhooks |
| `trigger` | Scheduled job | Cron tasks, cleanup, sync jobs |

## Step 1: Update Manifest

Add module declaration to `manifest.yml`:

### Issue Panel Example

```yaml
modules:
  jira:issuePanel:
    - key: my-new-panel
      function: my-panel-resolver
      resource: my-panel-resource
      title: My Panel Title
      icon: https://example.com/icon.png  # Optional

function:
  - key: my-panel-resolver
    handler: index.myPanelResolver

resources:
  - key: my-panel-resource
    path: static/my-panel

permissions:
  scopes:
    - read:jira-work  # Add required permissions
    - storage:app
```

### Global Page Example

```yaml
modules:
  jira:globalPage:
    - key: my-dashboard
      function: dashboard-resolver
      resource: dashboard-resource
      title: My Dashboard
      route: my-dashboard  # URL path

function:
  - key: dashboard-resolver
    handler: index.dashboardResolver

resources:
  - key: dashboard-resource
    path: static/dashboard
```

### Web Trigger Example

```yaml
modules:
  webtrigger:
    - key: external-webhook
      function: webhook-handler

function:
  - key: webhook-handler
    handler: index.handleWebhook
```

## Step 2: Create Resolver Function

Create resolver in `src/index.ts` or separate file:

```typescript
// src/index.ts
import type { ForgeContext } from '@jira-starter/types';
import { getFromStorage, setInStorage } from '@jira-starter/forge-utils';

/**
 * Resolver for My Panel
 *
 * Fetches panel data and tracks views
 */
export async function myPanelResolver(req: {
  context: ForgeContext;
  payload: { issueKey: string };
}) {
  const { context, payload } = req;

  // Log for debugging
  console.log('Panel resolver called for issue:', payload.issueKey);

  try {
    // Fetch data or perform operations
    const viewsKey = `views:${payload.issueKey}`;
    const viewsResult = await getFromStorage<number>(viewsKey);

    const viewCount = viewsResult.success && viewsResult.data ? viewsResult.data : 0;
    await setInStorage(viewsKey, viewCount + 1);

    // Return data to frontend
    return {
      issueKey: payload.issueKey,
      viewCount: viewCount + 1,
      timestamp: new Date().toISOString(),
      user: context.accountId,
    };
  } catch (error) {
    console.error('Resolver error:', error);
    return {
      error: (error as Error).message,
    };
  }
}
```

## Step 3: Create Custom UI Frontend

### 3.1: Create Frontend Directory

```bash
cd apps/your-app
mkdir -p src/frontend/my-panel
cd src/frontend/my-panel
```

### 3.2: Create Vite Config

```typescript
// src/frontend/my-panel/vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './', // CRITICAL: Must be './' for Forge
  build: {
    outDir: '../../../static/my-panel',
    emptyOutDir: true,
  },
});
```

### 3.3: Create package.json

```json
{
  "name": "my-panel",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@forge/bridge": "^4.0.0",
    "@jira-starter/ui": "workspace:*",
    "@jira-starter/jira-api": "workspace:*",
    "@tanstack/react-query": "^5.62.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "typescript": "^5.7.2",
    "vite": "^6.0.0"
  }
}
```

### 3.4: Create index.html

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My Panel</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/index.tsx"></script>
  </body>
</html>
```

### 3.5: Create Entry Point

```tsx
// src/frontend/my-panel/src/index.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App } from './App';
import '@jira-starter/ui/styles';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30000,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>
);
```

### 3.6: Create App Component

```tsx
// src/frontend/my-panel/src/App.tsx
import { useState, useEffect } from 'react';
import { invoke, view } from '@forge/bridge';
import { Spinner } from '@jira-starter/ui';
import { useIssue } from '@jira-starter/jira-api';

export function App() {
  const [issueKey, setIssueKey] = useState<string>('');
  const [panelData, setPanelData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Get context on mount
  useEffect(() => {
    async function init() {
      const context = await view.getContext();
      setIssueKey(context.extension.issue.key);
    }

    init();
  }, []);

  // Fetch panel data
  useEffect(() => {
    if (!issueKey) return;

    async function fetchData() {
      try {
        setLoading(true);
        const result = await invoke('myPanelResolver', { issueKey });
        setPanelData(result);
      } catch (error) {
        console.error('Failed to fetch panel data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [issueKey]);

  // Use JIRA API hook
  const { data: issueData, isLoading: issueLoading } = useIssue(issueKey);

  if (loading || issueLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Spinner size="large" />
      </div>
    );
  }

  if (!issueData?.success) {
    return <div>Failed to load issue data</div>;
  }

  const issue = issueData.data;

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">{issue.fields.summary}</h1>
      <p>Views: {panelData?.viewCount ?? 0}</p>
      <p>Last updated: {panelData?.timestamp}</p>
    </div>
  );
}
```

## Step 4: Build Frontend

```bash
cd src/frontend/my-panel
pnpm install
pnpm build
```

Output should be in `static/my-panel/` directory.

## Step 5: Deploy and Test

### Deploy

```bash
cd ../../../  # Back to app root
forge deploy
```

### Install (First Time)

```bash
forge install --site your-test-site.atlassian.net
```

### Test with Tunnel

```bash
forge tunnel
```

Navigate to a JIRA issue and check the panel appears in the sidebar.

## Step 6: Add Tests

### Backend Resolver Test

```typescript
// src/__tests__/resolvers.test.ts
import { describe, expect, it, vi } from 'vitest';
import { myPanelResolver } from '../index';

vi.mock('@forge/api', () => ({
  storage: {
    get: vi.fn(),
    set: vi.fn(),
  },
}));

describe('myPanelResolver', () => {
  it('should return panel data', async () => {
    const req = {
      context: {
        accountId: 'user-123',
        cloudId: 'cloud-456',
        locale: 'en-US',
        timezone: 'America/New_York',
      },
      payload: { issueKey: 'PROJ-1' },
    };

    const result = await myPanelResolver(req);

    expect(result.issueKey).toBe('PROJ-1');
    expect(result.viewCount).toBeGreaterThan(0);
  });
});
```

### Frontend Component Test

```typescript
// src/frontend/my-panel/src/__tests__/App.test.tsx
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { App } from '../App';

vi.mock('@forge/bridge', () => ({
  invoke: vi.fn(),
  view: {
    getContext: vi.fn(),
  },
}));

describe('App', () => {
  it('should render panel', async () => {
    const { invoke, view } = await import('@forge/bridge');

    vi.mocked(view.getContext).mockResolvedValue({
      extension: {
        issue: { key: 'PROJ-1', id: '10001' },
      },
    });

    vi.mocked(invoke).mockResolvedValue({
      issueKey: 'PROJ-1',
      viewCount: 5,
      timestamp: new Date().toISOString(),
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Views: 5/)).toBeInTheDocument();
    });
  });
});
```

## Step 7: Update Documentation

### App README

Update `apps/your-app/README.md`:

```markdown
## Modules

### My Panel

Panel displayed in JIRA issue sidebar showing view count and analytics.

**Location**: Issue View → Right Sidebar → My Panel

**Features**:
- View count tracking
- Real-time updates
- Integration with JIRA API

**Resolver**: `myPanelResolver` (`src/index.ts`)

**Frontend**: `src/frontend/my-panel/`

**Build**:
```bash
cd src/frontend/my-panel
pnpm build
```
```

## Checklist

- [ ] Updated `manifest.yml` with module declaration
- [ ] Created resolver function in `src/index.ts`
- [ ] Created frontend directory structure
- [ ] Created Vite config with `base: './'`
- [ ] Created `package.json` for frontend
- [ ] Created `index.html`
- [ ] Created entry point (`index.tsx`)
- [ ] Created App component
- [ ] Built frontend (`pnpm build`)
- [ ] Deployed to Forge (`forge deploy`)
- [ ] Tested with `forge tunnel`
- [ ] Added backend tests
- [ ] Added frontend tests
- [ ] Updated app README
- [ ] Verified module appears in JIRA

## Common Issues

### Module Not Appearing

**Problem**: Module doesn't show up in JIRA after deployment

**Solution**:
1. Check manifest syntax: `forge lint`
2. Verify resource path matches build output
3. Clear browser cache
4. Reinstall app: `forge install --upgrade`

### Blank Panel

**Problem**: Panel shows blank or fails to load

**Solution**:
1. Check `base: './'` in Vite config
2. Check browser console for errors
3. Verify resolver returns valid data
4. Check Forge logs: `forge logs --tail`

### Resolver Not Called

**Problem**: Resolver function never executes

**Solution**:
1. Verify function key in manifest matches handler
2. Check function is exported from `index.ts`
3. Redeploy: `forge deploy`

### Permission Errors

**Problem**: API calls fail with permission errors

**Solution**:
1. Add required scopes to `permissions.scopes` in manifest
2. Redeploy and reinstall app
3. Check Forge logs for specific permission error

## Best Practices

1. **Start simple** - Get basic module working before adding complexity
2. **Use TypeScript** - Type safety prevents runtime errors
3. **Error handling** - Always handle errors in resolvers and frontend
4. **Loading states** - Show spinners during async operations
5. **Test thoroughly** - Test in real JIRA with `forge tunnel`
6. **Follow naming** - Consistent naming for keys, functions, resources
7. **Document everything** - Update README with module details

## Resources

- [Forge Modules Reference](https://developer.atlassian.com/platform/forge/manifest-reference/modules/)
- [Custom UI Guide](https://developer.atlassian.com/platform/forge/custom-ui/)
- [Forge Bridge API](https://developer.atlassian.com/platform/forge/ui-modifications/forge-bridge/)
