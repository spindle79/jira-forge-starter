# Skill: add-app-feature

Adds new features or modules to an existing Forge app.

## Usage

```
/add-app-feature <feature-name> to <app-name>
```

Or natural language:
```
Add a webhook to my analytics-tracker app
Add JIRA API integration to my-first-app
Add a global page to the time-tracker app
```

## Parameters

- `feature-name` (required): What to add (module type, integration, or feature)
- `app-name` (required): Name of the existing app

## What This Skill Does

Extends an existing Forge app by adding:

1. New Forge modules (panels, pages, triggers, webhooks)
2. Framework integrations (JIRA API, UI components, utilities)
3. New features (authentication, storage, external APIs)
4. Updates manifest, creates resolvers, adds frontends as needed

## Instructions for AI

When this skill is invoked, follow these steps:

### Step 1: Verify App Exists

1. Check that `apps/<app-name>/` exists
2. Verify `manifest.yml` is present
3. Read the current manifest to understand existing modules

```bash
# Check app exists
ls apps/<app-name>/manifest.yml
```

If app doesn't exist, suggest using `/create-forge-app` instead.

### Step 2: Determine Feature Type

Identify what type of feature to add:

**A. New Forge Module** (issue-panel, global-page, etc.):
- Requires manifest update
- New resolver function
- New frontend (for UI modules)
- New static resource

**B. Framework Integration**:
- JIRA API hooks (useIssue, useProject, etc.)
- UI components (@jira-starter/ui)
- Utilities (@jira-starter/utils)
- Requires updating frontend package.json

**C. New Feature**:
- Storage integration
- External API calls
- Authentication
- Webhooks/triggers
- Requires code changes only

### Step 3: Ask Clarifying Questions

Based on feature type, ask relevant questions:

For **new modules**:
```
1. What should the module be called? (key name)
2. What should the display title be?
3. (If global/project page) What route should it use?
4. What permissions does it need?
```

For **integrations**:
```
1. Which specific hooks/components do you need?
2. Should I update existing frontends or create new one?
3. Do you need example usage code?
```

For **webhooks**:
```
1. What should trigger the webhook?
2. What data format do you expect?
3. Should it validate incoming requests?
```

For **triggers**:
```
1. How often should it run? (hour, day, week, month, or cron expression)
2. What should the job do?
```

### Step 4: Update Manifest (if needed)

If adding a new module, update `manifest.yml`:

**For Issue Panel**:
```yaml
# Add to modules section
jira:issuePanel:
  - key: <new-key>
    function: <new-key>-resolver
    resource: <new-key>-resource
    title: <Display Title>

# Add to function section
function:
  - key: <new-key>-resolver
    handler: index.<camelCaseKey>Resolver

# Add to resources section
resources:
  - key: <new-key>-resource
    path: static/<new-key>
```

**For Global Page**:
```yaml
jira:globalPage:
  - key: <new-key>
    function: <new-key>-resolver
    resource: <new-key>-resource
    title: <Display Title>
    route: <route-name>
```

**For Web Trigger**:
```yaml
webtrigger:
  - key: <new-key>
    function: <new-key>-handler
```

**For Scheduled Trigger**:
```yaml
trigger:
  - key: <new-key>
    function: <new-key>-handler
    interval: day  # or hour, week, month
    # OR
    # schedule: cron("0 0 * * *")  # Daily at midnight
```

**Update permissions** if new scopes needed:
```yaml
permissions:
  scopes:
    - read:jira-work
    - write:jira-work  # If creating/updating issues
    - storage:app
    - external:https://api.example.com/*  # If calling external API
```

### Step 5: Add/Update Backend Code

Add new resolver functions to `src/index.ts`:

**For UI Module Resolver**:
```typescript
export async function <camelCaseKey>Resolver(req: {
  context: ForgeContext;
  payload?: any;
}) {
  const { context } = req;

  console.log('<Module> resolver called', {
    context: context.extension,
    accountId: context.accountId,
  });

  // Add specific logic here

  return {
    message: 'Data from resolver',
    timestamp: new Date().toISOString(),
  };
}
```

**For Webhook Handler**:
```typescript
export async function <camelCaseKey>Handler(req: {
  body: string;
  headers: Record<string, string>;
  queryParameters: Record<string, string>;
}) {
  console.log('Webhook received', {
    headers: req.headers,
    query: req.queryParameters,
  });

  try {
    const payload = JSON.parse(req.body);

    // Validate payload
    if (!payload.eventType) {
      return {
        success: false,
        error: 'Missing eventType in payload',
      };
    }

    // Process webhook
    // ... your logic here

    return {
      success: true,
      message: 'Webhook processed',
    };
  } catch (error) {
    console.error('Webhook error:', error);
    return {
      success: false,
      error: (error as Error).message,
    };
  }
}
```

**For Scheduled Trigger**:
```typescript
export async function <camelCaseKey>Handler() {
  console.log('Scheduled job running at:', new Date().toISOString());

  try {
    // Your scheduled task logic
    // e.g., cleanup old data, send notifications, sync with external API

    return {
      success: true,
      message: 'Job completed',
    };
  } catch (error) {
    console.error('Scheduled job error:', error);
    return {
      success: false,
      error: (error as Error).message,
    };
  }
}
```

**For Storage Integration**:
```typescript
import { getFromStorage, setInStorage, getUserScopedKey } from '@jira-starter/forge-utils';

export async function saveUserPreferences(req: {
  context: ForgeContext;
  payload: { theme: string; notifications: boolean };
}) {
  const { context, payload } = req;

  const key = getUserScopedKey(context, 'preferences');
  await setInStorage(key, payload);

  return {
    success: true,
    message: 'Preferences saved',
  };
}

export async function getUserPreferences(req: {
  context: ForgeContext;
}) {
  const { context } = req;

  const key = getUserScopedKey(context, 'preferences');
  const result = await getFromStorage(key);

  if (result.success && result.data) {
    return {
      success: true,
      data: result.data,
    };
  }

  // Return defaults
  return {
    success: true,
    data: {
      theme: 'light',
      notifications: true,
    },
  };
}
```

**For External API Integration**:
```typescript
export async function fetchExternalData(req: {
  context: ForgeContext;
  payload: { query: string };
}) {
  try {
    const response = await fetch(`https://api.example.com/search?q=${req.payload.query}`, {
      headers: {
        'Authorization': 'Bearer YOUR_API_KEY',
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error('External API error:', error);
    return {
      success: false,
      error: (error as Error).message,
    };
  }
}
```

### Step 6: Create Frontend (for UI modules)

If adding a UI module, create frontend:

```
src/frontend/<module-key>/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    └── index.tsx
```

Use the same templates as in `create-forge-app` skill.

### Step 7: Add Framework Integrations (if requested)

**For JIRA API Integration**:

Update `src/frontend/<module>/package.json`:
```json
{
  "dependencies": {
    "@jira-starter/jira-api": "workspace:*",
    "@jira-starter/types": "workspace:*",
    "@tanstack/react-query": "^5.90.0"
  }
}
```

Update `src/frontend/<module>/src/index.tsx`:
```tsx
import { useIssue, useUpdateIssue } from '@jira-starter/jira-api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

function IssuePanel({ issueKey }: { issueKey: string }) {
  const { data, isLoading, error } = useIssue(issueKey);
  const { mutate: updateIssue } = useUpdateIssue();

  if (isLoading) return <div>Loading...</div>;
  if (error || !data?.success) return <div>Error loading issue</div>;

  return (
    <div>
      <h2>{data.data.fields.summary}</h2>
      <p>Status: {data.data.fields.status.name}</p>
      {/* Add your UI here */}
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

**For UI Components**:

Update `src/frontend/<module>/package.json`:
```json
{
  "dependencies": {
    "@jira-starter/ui": "workspace:*"
  }
}
```

Update `src/frontend/<module>/src/index.tsx`:
```tsx
import { Button, Spinner, IssueCard, StatusBadge } from '@jira-starter/ui';
import '@jira-starter/ui/styles';

function App() {
  return (
    <div style={{ padding: '20px' }}>
      <h2>My App</h2>
      <Button appearance="primary" onClick={() => console.log('clicked')}>
        Click Me
      </Button>
      <StatusBadge status="In Progress" />
    </div>
  );
}
```

**For Utilities**:

Update `src/frontend/<module>/package.json`:
```json
{
  "dependencies": {
    "@jira-starter/utils": "workspace:*"
  }
}
```

Use in code:
```tsx
import { truncate, cn, retry } from '@jira-starter/utils';

function Component({ text }: { text: string }) {
  return (
    <div className={cn('base-class', someCondition && 'conditional-class')}>
      <p>{truncate(text, 50)}</p>
    </div>
  );
}
```

### Step 8: Update Build Scripts

Update `apps/<app-name>/package.json` scripts if new frontend added:

```json
{
  "scripts": {
    "build:frontend": "pnpm run build:panel && pnpm run build:page && pnpm run build:<new-module>",
    "build:<new-module>": "cd src/frontend/<new-module> && pnpm install && pnpm build",
    "dev:<new-module>": "cd src/frontend/<new-module> && pnpm dev"
  }
}
```

### Step 9: Update README

Add new feature to README:

```markdown
## Features

- ✅ Issue Panel - View issue details
- ✅ Global Page - Dashboard view
- ✅ <New Feature> - <Description>

## Modules

### <New Module Name>

<Description of what it does>

**Location**: <Where to find it in JIRA>

**Features**:
- <List features>
```

### Step 10: Validate and Report

1. **Summarize changes**:
   ```
   Added <feature-name> to <app-name>:

   Files modified:
   - manifest.yml (added <module-type> module)
   - src/index.ts (added <resolverName> function)

   Files created:
   - src/frontend/<module-key>/... (new frontend)

   Dependencies added:
   - @jira-starter/jira-api
   - @tanstack/react-query
   ```

2. **Provide next steps**:
   ```
   To deploy the changes:

   1. Build the new frontend:
      cd apps/<app-name>
      pnpm run build:<module>

   2. Deploy to Forge:
      forge deploy

   3. If tunnel is running, restart it:
      Ctrl+C, then: forge tunnel

   4. Refresh JIRA to see changes

   To test the new <feature>:
   <Specific testing instructions>
   ```

3. **Testing tips**:
   - For webhooks: Provide curl example
   - For triggers: Explain how to test/invoke
   - For UI modules: Explain where to find in JIRA

## Common Feature Additions

### Add Webhook

```yaml
# manifest.yml
webtrigger:
  - key: external-webhook
    function: webhookHandler
```

```typescript
// src/index.ts
export async function webhookHandler(req) {
  const payload = JSON.parse(req.body);
  console.log('Webhook:', payload);
  return { success: true };
}
```

Test:
```bash
curl -X POST \
  https://your-site.atlassian.net/gateway/api/webhook/invoke/external-webhook \
  -H "Content-Type: application/json" \
  -d '{"event": "test"}'
```

### Add Scheduled Job

```yaml
# manifest.yml
trigger:
  - key: daily-cleanup
    function: dailyCleanup
    interval: day
```

```typescript
// src/index.ts
export async function dailyCleanup() {
  console.log('Running daily cleanup');
  // Cleanup logic
  return { success: true };
}
```

### Add Storage

No manifest changes needed. Just use in code:

```typescript
import { getFromStorage, setInStorage, getUserScopedKey } from '@jira-starter/forge-utils';

export async function saveData(req) {
  const key = getUserScopedKey(req.context, 'data');
  await setInStorage(key, req.payload);
  return { success: true };
}
```

### Add External API

Add permission to manifest:
```yaml
permissions:
  scopes:
    - external:https://api.example.com/*
```

Use in resolver:
```typescript
export async function callExternalAPI() {
  const response = await fetch('https://api.example.com/data');
  const data = await response.json();
  return data;
}
```

## References

- [Forge Guide](../.ai/forge-guide.md)
- [Workflow: Adding a Forge Module](../.ai/workflows/adding-forge-module.md)
- [Coding Standards](../.ai/coding-standards.md)

## Example Usage

```
User: Add a webhook to my analytics-tracker app

AI: I'll add a webhook to your analytics-tracker app.

[Asks questions]
- What should the webhook be called? (key name)
- What kind of events will it handle?
- Should it validate requests?

[Makes changes]
- Updated manifest.yml with webtrigger module
- Added webhookHandler function to src/index.ts
- Updated README with webhook documentation

Next steps:
1. forge deploy
2. Test webhook with:
   curl -X POST https://your-site.atlassian.net/gateway/api/webhook/invoke/<key> \
     -H "Content-Type: application/json" \
     -d '{"test": "data"}'
3. Check logs: forge logs --tail

Your webhook is ready!
```

## Notes

- Always maintain consistency with existing code style
- Update tests if app has them
- Don't break existing functionality
- Suggest related features that might be useful
- Remind about permissions if new scopes needed
