# Workflow: Creating a Forge App

Complete step-by-step workflow for creating a new Atlassian Forge app in this framework.

## Overview

This workflow guides you through creating a new Forge app from scratch, including:
- Choosing between Forge UI (simple) or Custom UI (advanced)
- Setting up the directory structure
- Configuring the manifest
- Creating UI components
- Deploying to JIRA

**Time to complete**:
- Forge UI: 10-15 minutes (recommended for most apps)
- Custom UI: 30-45 minutes (only if you need full design control)

## Prerequisites

- [x] Node.js 20.x or 22.x installed (use `nvm use` in project root)
- [x] Forge CLI installed globally (`npm install -g @forge/cli`)
- [x] Logged in to Forge (`forge login`)
- [x] JIRA Cloud site for testing
- [x] Developer Space created (automatic during first app registration)

## Quick Start (Using Skills)

```bash
# The fastest way - use the skill!
/create-forge-app my-analytics-app

# Or with natural language
Create a new Forge app called "time-tracker" with an issue panel and global page
```

The skill will ask clarifying questions and create everything for you.

## Manual Workflow

If you prefer to create manually or need to understand the process:

### Step 0: Choose UI Framework

**CRITICAL FIRST DECISION**: Forge UI or Custom UI?

**Use Forge UI (Recommended)** when:
- Building standard JIRA panels or pages
- UI needs can be met with built-in components
- You want fast development with no build process
- **Default choice for 90% of apps**

**Use Custom UI** only when:
- Need pixel-perfect custom design
- Want to use React component libraries (Material-UI, etc.)
- Need complex visualizations or custom CSS
- Have existing React components to integrate

See [.ai/forge-mcp-usage.md](.ai/forge-mcp-usage.md) for detailed comparison.

**This guide splits into two paths from here:**
- **Path A: Forge UI** (simpler, faster)
- **Path B: Custom UI** (complex, more control)

Follow the path you chose above.

---

## Path A: Forge UI (Recommended)

### Step 1: Plan Your Forge UI App

Decide on:

1. **App name** (kebab-case, e.g., "issue-analytics")
2. **Module type**:
   - Issue Panel - Panel in issue view sidebar (most common)
   - Global Page - Standalone page
   - Project Page - Project settings page
   - Admin Page - App configuration
   - Note: Web triggers and scheduled triggers work the same way

3. **Permissions required**:
   - `read:jira-work` - Read issues, projects (most apps need this)
   - `write:jira-work` - Create/update issues
   - `storage:app` - App storage
   - `external:*` - Call external APIs

---

## Path B: Custom UI (Advanced)

### Step 1: Plan Your Custom UI App

Decide on:

1. **App name** (kebab-case, e.g., "issue-analytics")
2. **Modules needed**:
   - Issue Panel - Panel in issue view sidebar
   - Global Page - Standalone page
   - Project Page - Project settings page
   - Admin Page - App configuration
   - Web Trigger - Webhook endpoint
   - Trigger - Scheduled job

3. **Permissions required**:
   - `read:jira-work` - Read issues, projects (most apps need this)
   - `write:jira-work` - Create/update issues
   - `storage:app` - App storage (most apps need this)
   - `external:*` - Call external APIs

4. **Framework features**:
   - JIRA API integration (`@jira-starter/jira-api`)
   - UI components (`@jira-starter/ui`)
   - Utilities (`@jira-starter/utils`)

### Step 2: Create Directory Structure

```bash
# Create app directory
mkdir -p apps/my-app

# Create source directories
mkdir -p apps/my-app/src/frontend/issue-panel/src
mkdir -p apps/my-app/src/frontend/global-page/src

# Static directory will be created during build
```

### Step 3: Create manifest.yml

Create `apps/my-app/manifest.yml`:

**RECOMMENDED**: Use the legacy format (simpler and more reliable with current Forge CLI):

```yaml
app:
  id: ari:cloud:ecosystem::app/[PLACEHOLDER]

modules:
  # Issue Panel Module
  jira:issuePanel:
    - key: my-app-panel
      function: panel-resolver
      resource: panel-resource
      title: My App Panel
      icon: https://developer.atlassian.com/platform/forge/images/icons/issue-panel-icon.svg

  # Global Page Module
  jira:globalPage:
    - key: my-app-page
      function: page-resolver
      resource: page-resource
      title: My App
      route: my-app

function:
  # Resolver for issue panel
  - key: panel-resolver
    handler: index.panelResolver

  # Resolver for global page
  - key: page-resolver
    handler: index.pageResolver

resources:
  # Static resources for Custom UI
  - key: panel-resource
    path: static/issue-panel

  - key: page-resource
    path: static/global-page

permissions:
  scopes:
    - read:jira-work
    - storage:app
```

**Why Legacy Format (2026 Update)**:
- No `runtime` property needed - simpler configuration
- Direct `function:` reference in modules, not nested `resolver:`
- Handler paths are simpler: `index.functionName` not `src/index.functionName`
- More reliable with current Forge CLI versions
- See `.ai/forge-mcp-usage.md` for format comparison

### Step 4: Create Backend Resolvers

Create `apps/my-app/src/index.ts`:

```typescript
import { storage } from '@forge/api';

// Issue Panel Resolver
export async function panelResolver(req: any) {
  const { context } = req;

  console.log('Panel resolver called', {
    issueKey: context.extension?.issue?.key,
    accountId: context.accountId,
  });

  return {
    message: 'Hello from Issue Panel!',
    issueKey: context.extension?.issue?.key || 'Unknown',
    timestamp: new Date().toISOString(),
  };
}

// Global Page Resolver
export async function pageResolver(req: any) {
  const { context } = req;

  console.log('Page resolver called', {
    accountId: context.accountId,
  });

  return {
    message: 'Hello from Global Page!',
    timestamp: new Date().toISOString(),
  };
}
```

### Step 5: Create Frontend for Issue Panel

**index.html**:
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My App Panel</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/index.tsx"></script>
  </body>
</html>
```

**src/index.tsx**:
```tsx
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { invoke, view } from '@forge/bridge';

interface PanelData {
  message: string;
  issueKey: string;
  timestamp: string;
}

function App() {
  const [data, setData] = useState<PanelData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const result = await invoke<PanelData>('panel-resolver', {});
        setData(result);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;
  if (!data) return <div style={{ padding: '20px' }}>No data</div>;

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2 style={{ color: '#0052CC' }}>My App Panel</h2>
      <p><strong>Message:</strong> {data.message}</p>
      <p><strong>Issue:</strong> {data.issueKey}</p>
      <p><strong>Updated:</strong> {new Date(data.timestamp).toLocaleString()}</p>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**vite.config.ts**:
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './', // CRITICAL for Forge!
  build: {
    outDir: '../../../static/issue-panel',
    emptyOutDir: true,
  },
});
```

**package.json**:
```json
{
  "name": "my-app-panel",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@forge/bridge": "^3.0.0",
    "react": "^19.2.4",
    "react-dom": "^19.2.4"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "typescript": "^5.7.3",
    "vite": "^7.3.1"
  }
}
```

**tsconfig.json**:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

Repeat for global-page with similar structure.

### Step 6: Create Root package.json

Create `apps/my-app/package.json`:

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "private": true,
  "description": "My JIRA Forge App",
  "main": "src/index.ts",
  "scripts": {
    "build:frontend": "pnpm run build:panel && pnpm run build:page",
    "build:panel": "cd src/frontend/issue-panel && pnpm install && pnpm build",
    "build:page": "cd src/frontend/global-page && pnpm install && pnpm build",
    "dev:panel": "cd src/frontend/issue-panel && pnpm dev",
    "dev:page": "cd src/frontend/global-page && pnpm dev"
  },
  "dependencies": {
    "@forge/api": "^4.0.0"
  },
  "devDependencies": {
    "@forge/cli": "^10.0.0",
    "typescript": "^5.7.3"
  }
}
```

### Step 7: Create README

Create `apps/my-app/README.md` with:
- App description
- Setup instructions
- Development workflow
- Deployment guide
- Troubleshooting

See template in the `create-forge-app` skill.

### Step 8: Register the App

```bash
cd apps/my-app
forge register
```

Follow prompts:
1. Choose "Jira" as product
2. Enter app name
3. Select your Developer Space (or create new one)

This updates the `manifest.yml` with your app ID.

### Step 9: Build Frontend

```bash
# From apps/my-app
pnpm run build:frontend
```

This:
- Installs dependencies for each frontend
- Builds with Vite
- Outputs to `static/` directories

### Step 10: Deploy to Forge

```bash
forge deploy
```

First deployment takes longer. Subsequent deploys are faster.

### Step 11: Install on JIRA

```bash
forge install --site YOUR-SITE.atlassian.net
```

Choose "Jira" when prompted.

### Step 12: Start Tunnel for Development

```bash
forge tunnel
```

Keep this running while developing.

### Step 13: Test Your App

1. Go to your JIRA Cloud site
2. Navigate to any issue
3. Look for "My App Panel" in the right sidebar
4. Click the Apps menu and find "My App" for the global page

## Adding Framework Features

### Using JIRA API Hooks

Update frontend `package.json`:
```json
{
  "dependencies": {
    "@jira-starter/jira-api": "workspace:*",
    "@jira-starter/types": "workspace:*",
    "@tanstack/react-query": "^5.90.0"
  }
}
```

Update frontend code:
```tsx
import { useIssue } from '@jira-starter/jira-api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

function IssuePanel({ issueKey }: { issueKey: string }) {
  const { data, isLoading } = useIssue(issueKey);

  if (isLoading) return <div>Loading...</div>;
  if (!data?.success) return <div>Error</div>;

  return (
    <div>
      <h2>{data.data.fields.summary}</h2>
      <p>Status: {data.data.fields.status.name}</p>
    </div>
  );
}

function App() {
  const [context, setContext] = useState<any>(null);

  useEffect(() => {
    view.getContext().then(setContext);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <IssuePanel issueKey={context?.extension?.issue?.key} />
    </QueryClientProvider>
  );
}
```

### Using UI Components

Update frontend `package.json`:
```json
{
  "dependencies": {
    "@jira-starter/ui": "workspace:*"
  }
}
```

Update frontend code:
```tsx
import { Button, Spinner, IssueCard } from '@jira-starter/ui';
import '@jira-starter/ui/styles';

function App() {
  return (
    <div style={{ padding: '20px' }}>
      <Button appearance="primary" onClick={() => console.log('clicked')}>
        Click Me
      </Button>
    </div>
  );
}
```

### Using Forge Storage

Update backend code:
```typescript
import { getFromStorage, setInStorage, getUserScopedKey } from '@jira-starter/forge-utils';

export async function saveUserData(req: any) {
  const { context, payload } = req;

  const key = getUserScopedKey(context, 'data');
  await setInStorage(key, payload);

  return { success: true };
}

export async function getUserData(req: any) {
  const { context } = req;

  const key = getUserScopedKey(context, 'data');
  const result = await getFromStorage(key);

  if (result.success && result.data) {
    return { success: true, data: result.data };
  }

  return { success: true, data: null };
}
```

Update manifest to add these functions:
```yaml
function:
  - key: save-user-data
    handler: index.saveUserData
  - key: get-user-data
    handler: index.getUserData
```

Call from frontend:
```tsx
const saveData = async (data: any) => {
  await invoke('save-user-data', data);
};

const loadData = async () => {
  const result = await invoke('get-user-data', {});
  return result.data;
};
```

## Development Best Practices

### 1. Start with Simple Template

Begin with basic functionality, then add complexity:
1. Create minimal resolver
2. Create simple frontend
3. Deploy and test
4. Add features iteratively

### 2. Use Tunnel for Backend Development

Keep `forge tunnel` running:
- Backend changes reflect immediately
- See console.log in terminal
- No redeploy needed

### 3. Rebuild Frontend After Changes

Frontend changes require rebuild:
```bash
cd src/frontend/issue-panel
pnpm build
```

Or use dev server for faster iteration:
```bash
pnpm dev
```

### 4. Check Logs Frequently

```bash
forge logs --tail
```

Watch for:
- Errors in resolvers
- Console.log output
- Function invocations

### 5. Validate Manifest Regularly

```bash
forge lint
```

Catches:
- Syntax errors
- Invalid module configurations
- Missing required fields

## Common Issues

### "base: '/' causes blank page"

**Solution**: Always use `base: './'` in `vite.config.ts`

### "Module not appearing in JIRA"

**Solutions**:
1. Hard refresh: Cmd+Shift+R (Mac) / Ctrl+Shift+F5 (Windows)
2. Check installation: `forge install --list`
3. Reinstall: `forge install --upgrade`

### "Resolver not being called"

**Solutions**:
1. Check function key matches in manifest
2. Check handler path is correct
3. View logs: `forge logs --tail`
4. Restart tunnel

### "Node version warning"

**Solution**:
```bash
# Use project's .nvmrc
cd /path/to/project
nvm use
```

## Next Steps

After creating your app:

1. **Add more features** using `/add-app-feature`
2. **Create reusable components** using `/add-component`
3. **Add tests** using `/add-test`
4. **Read the guides**:
   - [Forge Guide](../forge-guide.md)
   - [Coding Standards](../coding-standards.md)
   - [Testing Guide](../testing-guide.md)

## Resources

- [Forge Documentation](https://developer.atlassian.com/platform/forge/)
- [JIRA REST API](https://developer.atlassian.com/cloud/jira/platform/rest/v3/)
- [Atlassian Design System](https://atlassian.design/)
- [Framework Packages](../../packages/)

## Checklist

- [ ] Node.js 20.x or 22.x installed
- [ ] Logged in to Forge
- [ ] App directory created
- [ ] manifest.yml configured
- [ ] Backend resolvers created
- [ ] Frontend(s) created with `base: './'`
- [ ] App registered with Forge
- [ ] Frontend built
- [ ] App deployed
- [ ] App installed on JIRA site
- [ ] Tunnel running
- [ ] App visible in JIRA
- [ ] README created
- [ ] Ready to develop!

---

**Estimated time**: 30-45 minutes for first app, 15-20 minutes for subsequent apps.
