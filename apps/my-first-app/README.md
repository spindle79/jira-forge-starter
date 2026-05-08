# My First App - JIRA Forge Issue Panel

A simple JIRA Forge app that displays a custom panel in the issue view.

## Prerequisites

- Node.js 22.x (use `nvm use` in the root directory)
- Forge CLI installed globally
- JIRA Cloud site for testing
- Atlassian account

## Setup Instructions

### 1. Switch to Correct Node Version

```bash
# From the root directory
cd <path/to/repo>
nvm use

# If you don't have Node 22.12.0:
nvm install 22.12.0
nvm use
```

### 2. Log in to Forge

```bash
forge login
```

This will open your browser to authenticate with your Atlassian account.

### 3. Create Developer Space (First Time Only)

If you don't have a Developer Space, you'll need to create one:

```bash
# Run this from your terminal (not through an IDE)
forge create
```

Follow the prompts to:
- Create a new Developer Space (give it a name)
- Choose "Jira" as the product
- Choose "UI Kit" or "Custom UI" template

OR manually create a Developer Space at:
https://developer.atlassian.com/console/myapps/

### 4. Register the App

```bash
cd apps/my-first-app
forge register
```

Follow the prompts:
- App name: "My First App" (or any name you prefer)
- This will update the `manifest.yml` with your app ID

### 5. Build the Frontend

```bash
cd src/frontend/issue-panel
pnpm install
pnpm build
```

This builds the React app and outputs to `static/issue-panel/`

### 6. Deploy the App

```bash
# Go back to app root
cd ../../..
forge deploy
```

### 7. Install on Your JIRA Site

```bash
forge install --site YOUR-SITE.atlassian.net
```

Replace `YOUR-SITE` with your actual JIRA Cloud site name.

Choose "Jira" when prompted for the product.

### 8. Start Development Tunnel

```bash
forge tunnel
```

This allows you to:
- Test changes to backend code in real-time
- See console.log output in your terminal
- Debug issues more easily

## Development Workflow

### Making Backend Changes

1. Edit `src/index.ts`
2. Save the file
3. With `forge tunnel` running, changes take effect immediately
4. Refresh the JIRA issue page to see changes

### Making Frontend Changes

1. Edit files in `src/frontend/issue-panel/src/`
2. Rebuild the frontend:
   ```bash
   cd src/frontend/issue-panel
   pnpm build
   ```
3. Refresh the JIRA issue page to see changes

### Frontend Development Mode (Optional)

For faster frontend iteration:

```bash
# Terminal 1: Keep tunnel running
forge tunnel

# Terminal 2: Run Vite dev server
cd src/frontend/issue-panel
pnpm dev
```

Make changes and see them hot-reload. When satisfied, run `pnpm build`.

## Viewing Your App

1. Go to your JIRA Cloud site
2. Navigate to any issue
3. Look for "My First Panel" in the right sidebar
4. You should see your app with:
   - A welcome message
   - The current issue key
   - A timestamp

## Viewing Logs

```bash
# Tail logs in real-time
forge logs --tail

# View specific function logs
forge logs --function=panel-resolver
```

## Troubleshooting

### App Not Showing?

- Verify installation: `forge install --list`
- Hard refresh the JIRA page: Cmd+Shift+R (Mac) or Ctrl+Shift+F5 (Windows)
- Check manifest: `forge lint`

### Blank Page?

- Ensure `base: './'` is in `vite.config.ts`
- Verify build output exists: `ls static/issue-panel`
- Redeploy: `forge deploy`

### Node Version Issues?

- Check version: `node --version`
- Should be 20.x or 22.x
- Use nvm: `nvm use` (from project root)

## Project Structure

```
my-first-app/
├── manifest.yml              # Forge app configuration
├── src/
│   ├── index.ts             # Backend resolver functions
│   └── frontend/
│       └── issue-panel/     # React frontend
│           ├── src/
│           │   └── index.tsx
│           ├── index.html
│           ├── vite.config.ts
│           └── package.json
├── static/
│   └── issue-panel/         # Built frontend (generated)
└── package.json
```

## Next Steps

- Explore the framework's shared packages
- Add more functionality to the resolver
- Style the frontend with Atlassian Design System
- Add more modules (global pages, project pages, etc.)
- Use the framework's skills: `/add-component`, `/add-forge-module`

## Resources

- [Forge Documentation](https://developer.atlassian.com/platform/forge/)
- [Framework Guide](../../.ai/forge-guide.md)
- [Coding Standards](../../.ai/coding-standards.md)
