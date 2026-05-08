# Getting Started with JIRA Forge Apps

Complete guide to get you up and running with local development and JIRA tunneling.

## ✅ What's Been Set Up

Your project now includes:

1. **`.nvmrc` file** - Ensures you use Node.js 22.12.0 (Forge-compatible)
2. **Your first app** - `apps/my-first-app/` with complete structure
3. **AI Skills** - `/create-forge-app` and `/add-app-feature` for rapid development
4. **Workflows** - Step-by-step guides in `.ai/workflows/`

## 🚀 Quick Start (5 Steps)

### 1. Switch to Correct Node Version

```bash
# Install nvm if you haven't: https://github.com/nvm-sh/nvm
cd <path/to/repo>
nvm use

# If Node 22.12.0 not installed:
nvm install 22.12.0
nvm use
```

### 2. Log in to Forge

```bash
forge login
```

This opens your browser to authenticate with Atlassian.

### 3. Register Your App

```bash
cd apps/my-first-app
forge register
```

**Important**: Run this in your **terminal** (not through IDE), as it requires interactive input.

Follow the prompts:
- If you don't have a Developer Space, you'll create one
- Choose "Jira" as the product
- Enter an app name (e.g., "My First App")

This will update `manifest.yml` with your app ID.

### 4. Build and Deploy

```bash
# Build the frontend
cd src/frontend/issue-panel
pnpm install
pnpm build

# Go back to app root
cd ../../..

# Deploy to Forge
forge deploy
```

### 5. Install and Tunnel

```bash
# Install on your JIRA site
forge install --site YOUR-SITE.atlassian.net

# Start development tunnel
forge tunnel
```

**Keep the tunnel running** while you develop!

## 🎯 View Your App in JIRA

1. Go to `https://YOUR-SITE.atlassian.net`
2. Navigate to any issue
3. Look for **"My First Panel"** in the right sidebar
4. You should see your app running!

## 🛠️ Development Workflow

### Making Backend Changes (Live Updates)

```bash
# Terminal 1: Keep tunnel running
forge tunnel

# Terminal 2: Edit code
# Open apps/my-first-app/src/index.ts
# Make changes and save
# Refresh JIRA issue page - changes appear instantly!
```

### Making Frontend Changes (Requires Rebuild)

```bash
# Terminal 1: Keep tunnel running
forge tunnel

# Terminal 2: Rebuild frontend
cd apps/my-first-app/src/frontend/issue-panel
pnpm build

# Refresh JIRA issue page to see changes
```

### Viewing Logs

```bash
# In another terminal
forge logs --tail

# This shows:
# - console.log from your backend
# - Errors and stack traces
# - Function invocations
```

## 🤖 Using AI Skills (The Fast Way!)

Instead of manually creating apps, use the AI skills:

### Create a New App

```bash
# Just ask naturally:
"Create a new Forge app called 'time-tracker' with an issue panel and global page"

# Or use the command:
/create-forge-app time-tracker
```

The AI will:
1. Ask what modules you want
2. Ask what permissions you need
3. Ask if you want framework features (JIRA API, UI components, etc.)
4. Create all files for you
5. Give you deployment instructions

### Add Features to Existing App

```bash
# Ask naturally:
"Add a webhook to my time-tracker app"
"Add JIRA API integration to my-first-app"
"Add a scheduled job that runs daily"

# Or use the command:
/add-app-feature webhook to time-tracker
```

The AI will:
1. Update manifest.yml
2. Add resolver functions
3. Create frontend (if UI module)
4. Update documentation
5. Give you testing instructions

## 📁 Your First App Structure

```
apps/my-first-app/
├── manifest.yml              # Forge configuration
├── package.json              # App dependencies and scripts
├── README.md                 # Setup and usage instructions
├── src/
│   ├── index.ts             # Backend resolver functions
│   └── frontend/
│       └── issue-panel/     # React frontend
│           ├── src/
│           │   └── index.tsx # Main React app
│           ├── index.html
│           ├── vite.config.ts
│           ├── package.json
│           └── tsconfig.json
└── static/
    └── issue-panel/         # Built frontend (auto-generated)
```

## 🎓 Learning Resources

### Framework Documentation

- **[Forge Guide](.ai/forge-guide.md)** - Complete Forge platform guide
- **[Coding Standards](.ai/coding-standards.md)** - Development best practices
- **[Testing Guide](.ai/testing-guide.md)** - Testing strategies
- **[Skills README](.skills/README.md)** - All available AI skills

### Workflows

- **[Creating a Forge App](.ai/workflows/creating-forge-app.md)** - Step-by-step guide
- Other workflows for common tasks

### Official Atlassian Docs

- [Forge Documentation](https://developer.atlassian.com/platform/forge/)
- [JIRA REST API](https://developer.atlassian.com/cloud/jira/platform/rest/v3/)
- [Atlassian Design System](https://atlassian.design/)

## 💡 Common Commands

```bash
# Forge commands
forge login                    # Authenticate
forge register                 # Register new app
forge deploy                   # Deploy app
forge install                  # Install on JIRA site
forge tunnel                   # Start dev tunnel
forge logs --tail              # View logs
forge install --list           # List installations
forge install --upgrade        # Upgrade installed app
forge lint                     # Validate manifest

# Build commands (from app root)
pnpm run build:frontend        # Build all frontends
pnpm run build:panel           # Build specific frontend
pnpm run dev:panel             # Run frontend dev server

# Framework commands (from repo root)
pnpm build                     # Build all packages
pnpm test                      # Run all tests
pnpm lint                      # Lint code
pnpm format                    # Format code
nvm use                        # Switch to correct Node version
```

## 🐛 Troubleshooting

### "Unsupported Node.js version"

```bash
cd <path/to/repo>
nvm use
```

### "Developer Space required"

Run `forge register` or `forge create` in your **terminal** (not IDE).
The interactive prompts will guide you through creating a Developer Space.

### App not showing in JIRA?

1. Hard refresh: `Cmd+Shift+R` (Mac) or `Ctrl+Shift+F5` (Windows)
2. Check installation: `forge install --list`
3. Reinstall: `forge install --upgrade`
4. Check manifest: `forge lint`

### Blank page in JIRA?

1. Verify `base: './'` in `vite.config.ts`
2. Check build output: `ls apps/my-first-app/static/issue-panel`
3. Rebuild: `cd src/frontend/issue-panel && pnpm build`
4. Redeploy: `forge deploy`

### Tunnel not working?

1. Only one tunnel can run at a time
2. Update CLI: `npm update -g @forge/cli`
3. Try debug mode: `forge tunnel --debug`

## 🎯 Next Steps

### Option 1: Enhance Your First App

```bash
# Add JIRA API integration
"Add JIRA API integration to my-first-app so I can display issue details"

# Add Atlassian Design System components
"Add UI components to my-first-app"

# Add storage
"Add user preferences storage to my-first-app"
```

### Option 2: Create a New App

```bash
# Create with specific features
"Create a new Forge app called 'sprint-analytics' with:
- An issue panel to show sprint metrics
- A global page for reports
- JIRA API integration
- Atlassian Design System components"
```

### Option 3: Explore Framework Packages

The framework provides:
- **`@jira-starter/jira-api`** - Type-safe JIRA API with React hooks
- **`@jira-starter/ui`** - Atlassian Design System components
- **`@jira-starter/utils`** - Common utilities (validation, formatting, etc.)
- **`@jira-starter/forge-utils`** - Forge storage helpers
- **`@jira-starter/types`** - TypeScript types

See [README.md](README.md) for package details.

## 📊 Development Timeline

- **First app setup**: 30-45 minutes
- **Subsequent apps**: 15-20 minutes (with skills: 5-10 minutes!)
- **Adding features**: 5-15 minutes
- **Build time**: 2-5 seconds (cached), 30-60 seconds (clean)
- **Deploy time**: 10-30 seconds

## 🤝 Getting Help

1. **Check the docs**: Start with [.ai/forge-guide.md](.ai/forge-guide.md)
2. **Use skills**: The AI skills handle most common tasks
3. **View logs**: `forge logs --tail` shows what's happening
4. **Browser console**: F12 in JIRA for frontend debugging
5. **Official docs**: [Forge Documentation](https://developer.atlassian.com/platform/forge/)

## 🎉 You're Ready!

You now have:
- ✅ A working Forge app
- ✅ Development environment configured
- ✅ AI skills for rapid development
- ✅ Complete documentation and guides

**Start building amazing JIRA apps!** 🚀

---

**Pro Tip**: Keep `forge tunnel` running in one terminal while you develop. It makes iteration much faster!
