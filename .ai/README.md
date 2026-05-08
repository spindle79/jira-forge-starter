# Forge Development Documentation

Complete guide to developing Atlassian Forge apps in this repository.

## Quick Start

**Creating a new Forge app?** Use the skill:

```
/create-forge-app my-app-name
```

The skill will ask you questions and set everything up automatically.

## Key Documentation

### Essential Reading

1. **[Forge UI Guide](forge-ui-guide.md)** - **START HERE** for most apps
   - Simple, declarative UI framework
   - No build process required
   - Recommended for 90% of use cases

2. **[Forge MCP Usage Guide](forge-mcp-usage.md)** - Decision guide
   - Forge UI vs Custom UI comparison
   - Manifest format reference
   - When to use each approach

3. **[Workflows: Creating Forge App](workflows/creating-forge-app.md)** - Manual setup
   - Step-by-step manual process
   - Both Forge UI and Custom UI instructions
   - Use when you need more control

### Reference Guides

- **[Forge Guide](forge-guide.md)** - Comprehensive Forge platform reference
- **[Coding Standards](coding-standards.md)** - Code style and best practices
- **[Testing Guide](testing-guide.md)** - Testing strategies

## Decision Tree: Forge UI or Custom UI?

```
Do you need pixel-perfect custom design?
├─ NO → Use Forge UI ✅ (Recommended)
│   ├─ No build process
│   ├─ Fast development
│   └─ Built-in components
│
└─ YES → Use Custom UI
    ├─ Full React control
    ├─ Any component library
    └─ Requires build process
```

**Default to Forge UI** unless you have a specific reason not to.

## Repository Structure

```
achieveAiJira/
├── .ai/                        # Documentation (this directory)
│   ├── README.md              # You are here
│   ├── forge-ui-guide.md      # Forge UI reference (START HERE)
│   ├── forge-mcp-usage.md     # UI comparison & decision guide
│   ├── forge-guide.md         # Platform reference
│   └── workflows/             # Step-by-step workflows
│
├── .skills/                    # AI Skills
│   ├── create-forge-app.md    # Create new app skill
│   └── add-app-feature.md     # Add features to apps
│
├── apps/                       # Forge applications
│   ├── letter-picker/         # Example Forge UI app
│   └── my-first-app/          # Example Custom UI app
│
├── packages/                   # Shared packages
│   ├── ui/                    # Shared UI components
│   ├── jira-api/              # JIRA API hooks
│   └── utils/                 # Utilities
│
└── mcp.json                    # Forge MCP configuration
```

## Common Tasks

### Create a New Forge UI App

```bash
# Use the skill (recommended)
/create-forge-app my-app

# Or manually
cd apps
mkdir my-app && cd my-app
# Follow forge-ui-guide.md
```

### Deploy an App

```bash
cd apps/my-app

# First time
forge register
forge deploy
forge install --site YOUR-SITE.atlassian.net

# Subsequent deploys
forge deploy
```

### Development with Live Reload

```bash
cd apps/my-app
forge tunnel
# Keep running, changes take effect on page refresh
```

### Debug an App

```bash
# View logs
forge logs --tail

# Add console.log to your code
console.log('Debug info:', data);
```

## Example Apps

### letter-picker (Forge UI)

Simple Forge UI app demonstrating:
- Dropdown selection
- State management with `useState`
- Dynamic content rendering
- Proper Forge UI structure

Location: `apps/letter-picker/`

**Key files**:
- `manifest.yml` - Simple Forge UI manifest
- `src/index.tsx` - All app code in one file
- `package.json` - Only needs `@forge/ui`

### my-first-app (Custom UI)

Custom UI app demonstrating:
- Frontend build process with Vite
- Custom React components
- Static resource serving
- More complex manifest structure

Location: `apps/my-first-app/`

## Forge CLI Commands

```bash
# Authentication
forge login
forge logout

# App lifecycle
forge register              # Register new app
forge deploy               # Deploy to development
forge deploy -e production # Deploy to production
forge install              # Install on Jira site
forge uninstall           # Uninstall from Jira site

# Development
forge tunnel              # Run locally with live reload
forge logs --tail         # View real-time logs

# Management
forge install list        # List installations
forge environments       # List environments
forge lint               # Validate manifest
```

## Troubleshooting

### "app must have required property 'runtime'"

**Cause**: Your Forge CLI version requires runtime property

**Solution**: Either:
1. Add `runtime: { name: nodejs22.x }` to manifest (for Custom UI)
2. Remove runtime and use Forge UI instead (simpler)

### "document should NOT have additional property 'function'"

**Cause**: When runtime is specified, Custom UI modules can't have both `function` and `resource`

**Solution**: For Custom UI with runtime, modules should have ONLY `resource`, not `function`

### App doesn't appear in Jira

**Solutions**:
1. Hard refresh: Cmd+Shift+R (Mac) / Ctrl+Shift+F5 (Windows)
2. Check installation: `forge install list`
3. Check logs: `forge logs --tail`
4. Reinstall: `forge install --upgrade`

### Frontend build fails (Custom UI)

**Solution**: Use `npm` not `pnpm` for frontend builds
```bash
cd src/frontend/issue-panel
npm install  # NOT pnpm install
npm run build
```

## Getting Help

### 1. Use the Forge MCP

The repository has Forge MCP configured (`mcp.json`) which provides:
- Official documentation
- Manifest validation
- API reference
- Best practices

### 2. Check Documentation

- **Forge UI**: See `forge-ui-guide.md`
- **Custom UI**: See `forge-mcp-usage.md`
- **General Forge**: See `forge-guide.md`

### 3. Community Resources

- [Forge Documentation](https://developer.atlassian.com/platform/forge/)
- [Forge Community](https://community.developer.atlassian.com/c/forge/46)
- [Forge Examples](https://developer.atlassian.com/platform/forge/example-apps/)

## Best Practices

### 1. Start with Forge UI

Default to Forge UI unless you have a specific reason to use Custom UI. You can always migrate later.

### 2. Use forge tunnel

During development, always use `forge tunnel` for instant feedback.

### 3. Check logs frequently

```bash
forge logs --tail
```

Watch for errors and debug with `console.log()`.

### 4. Keep it simple

Don't over-engineer. Build the minimum viable feature first.

### 5. Follow the skills

Use `/create-forge-app` and `/add-app-feature` skills to ensure consistency.

## Next Steps

1. **Read [Forge UI Guide](forge-ui-guide.md)** to understand the basics
2. **Try the example app** at `apps/letter-picker/`
3. **Create your first app** with `/create-forge-app`
4. **Add features** with `/add-app-feature`

## Contributing

When adding new apps or features:

1. Follow the patterns in existing apps
2. Update documentation if you learn something new
3. Add examples for common use cases
4. Keep skills and workflows synchronized

## Updates & Learnings

**Latest Updates (January 2026)**:

- ✅ Forge UI recommended over Custom UI for most use cases
- ✅ Created comprehensive Forge UI guide
- ✅ Updated all skills to support both Forge UI and Custom UI
- ✅ Documented manifest format differences
- ✅ Added troubleshooting for common errors
- ✅ Configured Forge MCP for official documentation access

See git history for detailed changes.
