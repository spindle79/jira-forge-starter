# Skill: create-forge-app

Creates a new Atlassian Forge app with the specified modules and features.

## Usage

```
/create-forge-app <app-name> [options]
```

Or natural language:
```
Create a new Forge app called "analytics-tracker" with an issue panel and global page
```

## Parameters

- `app-name` (required): Name of the app (kebab-case, e.g., "my-analytics-app")
- `modules` (optional): Comma-separated list of module types to include
- `features` (optional): Additional features to include

## What This Skill Does

This skill automates the complete setup of a new Forge app including:

1. Helps choose between Forge UI (simple) or Custom UI (advanced)
2. Creates app directory structure
3. Generates manifest.yml with requested modules
4. Creates source code (Forge UI components OR Custom UI setup)
5. Configures dependencies and scripts
6. Creates README with setup instructions
7. Provides deployment instructions

## Forge UI vs Custom UI Decision Guide

**Use Forge UI when**:
- Building standard JIRA extensions (panels, pages, forms)
- Want fast development with no build process
- UI requirements can be met with built-in components
- Prefer simplicity over customization
- **RECOMMENDED FOR MOST APPS**

**Use Custom UI when**:
- Need specific designs not possible with Forge UI components
- Want to use React component libraries (Material-UI, Ant Design, etc.)
- Need complex visualizations or custom CSS
- Have existing React components to integrate

See `.ai/forge-mcp-usage.md` for detailed comparison.

## Instructions for AI

When this skill is invoked, follow these steps:

### Step 1: Gather Requirements

Ask the user these questions if not provided:

1. **UI Framework**: Should this use Forge UI or Custom UI?
   - **Forge UI (Recommended)** - Simpler, no build process, declarative components
   - **Custom UI** - Full React control, requires build process, more complex
   - **See `.ai/forge-mcp-usage.md`** for detailed comparison
   - **Default to Forge UI** unless user needs custom design

2. **App name**: What should the app be called?
   - Must be kebab-case (e.g., "issue-analytics")
   - Will be used for directory name and default titles

3. **Module types**: Which Forge modules do you want?
   - `issue-panel` - Panel in issue sidebar (most common)
   - `global-page` - Standalone page in JIRA navigation
   - `project-page` - Page in project sidebar
   - `admin-page` - App configuration page
   - `webtrigger` - HTTP webhook endpoint
   - `trigger` - Scheduled job/cron
   - Can select multiple

4. **Permissions**: What JIRA data will the app access?
   - `read:jira-work` - Read issues, projects, etc. (default)
   - `write:jira-work` - Create/update issues
   - `read:jira-user` - Read user information
   - `storage:app` - App storage (default)
   - `external:*` - Call external APIs

### Step 2: Create Directory Structure

**For Forge UI** (simpler):
```
apps/<app-name>/
├── manifest.yml
├── package.json
├── README.md
└── src/
    └── index.tsx
```

**For Custom UI** (complex):
```
apps/<app-name>/
├── manifest.yml
├── package.json
├── README.md
├── src/
│   └── frontend/
│       ├── issue-panel/       (if issue-panel module)
│       ├── global-page/        (if global-page module)
│       └── [other-modules]/
└── static/                     (created during build)
```

### Step 3: Generate manifest.yml

**For Forge UI** (recommended):

```yaml
app:
  id: ari:cloud:ecosystem::app/[PLACEHOLDER]

modules:
  jira:issuePanel:
    - key: <app-name>-panel
      function: main
      title: <App Title>
      icon: https://developer.atlassian.com/platform/forge/images/icons/issue-panel-icon.svg

function:
  - key: main
    handler: index.run

permissions:
  scopes:
    - read:jira-work
    - storage:app
```

**For Custom UI** (when you need full React control):

```yaml
app:
  id: ari:cloud:ecosystem::app/[PLACEHOLDER]
  runtime:
    name: nodejs22.x

modules:
  jira:issuePanel:
    - key: <app-name>-panel
      resource: issue-panel-resource
      title: <App Title>
      icon: https://developer.atlassian.com/platform/forge/images/icons/issue-panel-icon.svg

resources:
  - key: issue-panel-resource
    path: static/issue-panel

permissions:
  scopes:
    - read:jira-work
    - storage:app
```

**CRITICAL NOTES**:
- **Forge UI**: Simple, use `function:` reference in module
- **Custom UI with runtime**: CANNOT have both `function` and `resource` in same module
- **See `.ai/forge-mcp-usage.md`** for full comparison and decision guide

**Forge UI Module Templates**:

Issue Panel:
```yaml
jira:issuePanel:
  - key: <key>
    function: main
    title: <Title>
    icon: <icon-url>
```

Global Page:
```yaml
jira:globalPage:
  - key: <key>
    function: main
    title: <Title>
    route: <route>
```

Web Trigger:
```yaml
webtrigger:
  - key: <key>
    function: webhook-handler
```

Scheduled Trigger:
```yaml
trigger:
  - key: <key>
    function: cron-handler
    interval: day  # or: hour, week, month
```

### Step 4: Create Source Code

**For Forge UI** - Create `src/index.tsx`:

```tsx
import ForgeUI, {
  render,
  Fragment,
  IssuePanel,
  Text,
  Strong,
  useState
} from '@forge/ui';

const App = () => {
  const [count, setCount] = useState(0);

  return (
    <Fragment>
      <Text>
        <Strong>My Forge UI App</Strong>
      </Text>
      <Text>Count: {count}</Text>
      <Button text="Increment" onClick={() => setCount(count + 1)} />
    </Fragment>
  );
};

export const run = render(
  <IssuePanel>
    <App />
  </IssuePanel>
);
```

**For Custom UI** - Create resolvers and frontend separately:

`src/index.ts`:
```typescript
import { storage } from '@forge/api';
import type { ForgeContext } from '@jira-starter/types';

// Resolver for Custom UI (if needed)
export async function issuePanelResolver(req: {
  context: ForgeContext;
  payload?: any;
}) {
  const { context } = req;

  console.log('Issue panel resolver called', {
    issueKey: context.extension?.issue?.key,
    accountId: context.accountId,
  });

  return {
    message: 'Hello from Forge!',
    issueKey: context.extension?.issue?.key || 'Unknown',
    timestamp: new Date().toISOString(),
  };
}

// For webhooks
export async function webhookHandler(req: {
  body: string;
  headers: Record<string, string>;
  queryParameters: Record<string, string>;
}) {
  const payload = JSON.parse(req.body);
  console.log('Webhook received:', payload);

  return { success: true, message: 'Webhook processed' };
}

// For scheduled triggers
export async function scheduledJobHandler() {
  console.log('Scheduled job running at:', new Date().toISOString());

  // Perform scheduled task

  return { success: true };
}
```

### Step 5: Create Frontend for Each UI Module

For each UI module (issue-panel, global-page, etc.), create:

**Directory structure**:
```
src/frontend/<module-name>/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    └── index.tsx
```

**index.html**:
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title><Module Title></title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/index.tsx"></script>
  </body>
</html>
```

**src/index.tsx** (basic template):
```tsx
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { invoke, view } from '@forge/bridge';

interface AppData {
  message: string;
  issueKey?: string;
  timestamp: string;
}

function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const context = await view.getContext();
        const result = await invoke<AppData>('<resolver-function-key>', {});
        setData(result);
      } catch (err) {
        console.error('Error:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;
  if (error) return <div style={{ padding: '20px', color: 'red' }}>Error: {error}</div>;
  if (!data) return <div style={{ padding: '20px' }}>No data</div>;

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2><Module Title></h2>
      <p>{data.message}</p>
      {data.issueKey && <p>Issue: {data.issueKey}</p>}
      <p>Last updated: {new Date(data.timestamp).toLocaleString()}</p>
    </div>
  );
}

const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
```

**If user requested framework features**, enhance the template:

With JIRA API integration:
```tsx
import { useIssue } from '@jira-starter/jira-api';
import { IssueCard, Spinner } from '@jira-starter/ui';
import '@jira-starter/ui/styles';

function App() {
  const [context, setContext] = useState<any>(null);

  useEffect(() => {
    view.getContext().then(setContext);
  }, []);

  const { data, isLoading, error } = useIssue(context?.extension?.issue?.key);

  if (isLoading) return <Spinner />;
  if (error) return <div>Error loading issue</div>;
  if (!data?.success) return <div>Failed to load</div>;

  return <IssueCard issue={data.data} />;
}
```

With Atlassian Design System:
```tsx
import { Button, Spinner, Lozenge } from '@jira-starter/ui';
import '@jira-starter/ui/styles';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div style={{ padding: '20px' }}>
      <h2>Counter App</h2>
      <Lozenge appearance="success">{count}</Lozenge>
      <Button appearance="primary" onClick={() => setCount(count + 1)}>
        Increment
      </Button>
    </div>
  );
}
```

**vite.config.ts**:
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './', // CRITICAL: Required for Forge
  build: {
    outDir: '../../../static/<module-name>',
    emptyOutDir: true,
  },
});
```

**package.json**:
```json
{
  "name": "<app-name>-<module-name>",
  "private": true,
  "version": "0.0.0",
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

**If framework features requested**, add dependencies:
```json
{
  "dependencies": {
    "@forge/bridge": "^3.0.0",
    "@jira-starter/jira-api": "workspace:*",
    "@jira-starter/types": "workspace:*",
    "@jira-starter/ui": "workspace:*",
    "@jira-starter/utils": "workspace:*",
    "@tanstack/react-query": "^5.90.0",
    "react": "^19.2.4",
    "react-dom": "^19.2.4"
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

### Step 6: Create Root package.json

**For Forge UI** - Create `apps/<app-name>/package.json`:

```json
{
  "name": "<app-name>",
  "version": "1.0.0",
  "private": true,
  "description": "<App description>",
  "main": "src/index.tsx",
  "dependencies": {
    "@forge/ui": "^1.0.0"
  },
  "devDependencies": {
    "@forge/cli": "^10.0.0",
    "typescript": "^5.7.3"
  }
}
```

**For Custom UI** - Create `apps/<app-name>/package.json`:

**IMPORTANT**: Use `npm` for frontend builds, NOT `pnpm`. The pnpm workspace mode interferes with frontend dependencies.

```json
{
  "name": "<app-name>",
  "version": "1.0.0",
  "private": true,
  "description": "<App description>",
  "main": "src/index.ts",
  "scripts": {
    "build:frontend": "npm run build:panel && npm run build:page",
    "build:panel": "cd src/frontend/issue-panel && npm install && npm run build",
    "build:page": "cd src/frontend/global-page && npm install && npm run build",
    "dev:panel": "cd src/frontend/issue-panel && npm run dev",
    "dev:page": "cd src/frontend/global-page && npm run dev"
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

Adjust scripts based on actual modules created.

### Step 7: Create README.md

Create comprehensive README with:

```markdown
# <App Name>

<Brief description of what the app does>

## Features

- <List features based on modules>
- <List integrations>

## Setup Instructions

[Include standard setup from template]

## Development

[Include development workflow]

## Deployment

[Include deployment instructions]
```

See the template in `.ai/workflows/creating-forge-app.md` for full README structure.

### Step 8: Validate and Report

1. **List all created files**:
   ```
   Created files:
   - apps/<app-name>/manifest.yml
   - apps/<app-name>/package.json
   - apps/<app-name>/README.md
   - apps/<app-name>/src/index.ts
   - apps/<app-name>/src/frontend/<module>/...
   ```

2. **Provide next steps**:
   ```
   Next steps to get your app running:

   1. Switch to Node.js 22.x:
      cd /path/to/repo
      nvm use

   2. Log in to Forge:
      forge login

   3. Register the app:
      cd apps/<app-name>
      forge register

   4. Build frontend(s):
      pnpm run build:frontend

   5. Deploy:
      forge deploy

   6. Install on JIRA:
      forge install --site YOUR-SITE.atlassian.net

   7. Start tunnel for development:
      forge tunnel

   8. Visit any JIRA issue to see your app!
   ```

3. **Additional tips**:
   - Remind about `.nvmrc` for Node version
   - Link to relevant framework documentation
   - Suggest related skills if they want to extend

## References

- [Workflow: Creating a Forge App](../.ai/workflows/creating-forge-app.md)
- [Forge Guide](../.ai/forge-guide.md)
- [Coding Standards](../.ai/coding-standards.md)
- [Project Context](../.ai/project-context.md)

## Example Usage

```
User: Create a new Forge app called "time-tracker" with an issue panel and global page

AI: I'll create a new Forge app called "time-tracker" with an issue panel and a global page.

[Asks clarifying questions]
- What permissions do you need? (suggests read:jira-work, storage:app)
- Do you want to use the framework's JIRA API integration? (yes/no)
- Do you want Atlassian Design System components? (yes/no)

[Creates all files]

Next steps:
1. cd apps/time-tracker
2. forge register
3. pnpm run build:frontend
4. forge deploy
5. forge install --site your-site.atlassian.net
6. forge tunnel

Your app is ready! Visit any JIRA issue to see the time tracker panel.
```

## Notes

- Always use TypeScript strict mode
- Always set `base: './'` in vite.config.ts
- Follow the Result pattern for error handling if integrating with framework packages
- Use console.log liberally in resolvers for debugging
- Remind users to check `forge logs --tail` for backend debugging
