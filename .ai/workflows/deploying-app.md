# Workflow: Deploying a Forge App

Complete deployment guide for Forge apps from development to production.

## Prerequisites

- Forge CLI installed (`npm install -g @forge/cli`)
- Forge account with Atlassian
- Completed app development
- All tests passing
- JIRA Cloud site for installation

## Deployment Environments

| Environment | Purpose | Use Case |
|------------|---------|----------|
| **Development** | Local testing with tunnel | Day-to-day development |
| **Staging** | Pre-production testing | Integration testing, QA |
| **Production** | Live app for users | Production use |

## Pre-Deployment Checklist

### Code Quality

```bash
# Run all quality checks
pnpm lint          # Linting
pnpm type-check    # TypeScript
pnpm test          # Tests with coverage
pnpm build         # Build all packages
```

All checks must pass before deployment.

### Build Frontend

```bash
cd apps/your-app/src/frontend/module-name
pnpm build
```

Verify output in `static/module-name/` directory:

```bash
ls -la ../../static/module-name/

# Should see:
# index.html
# assets/
```

### Validate Manifest

```bash
cd apps/your-app
forge lint
```

Fix any manifest errors before deploying.

### Test with Tunnel

```bash
forge tunnel
```

Verify app works correctly in JIRA before deploying.

## Step 1: Login to Forge

```bash
forge login
```

This opens browser to authenticate with Atlassian.

**Verify login**:
```bash
forge whoami
```

## Step 2: Register App (First Time Only)

```bash
cd apps/your-app
forge register
```

Prompts:
- **App name**: Enter descriptive name
- **Site**: Select JIRA Cloud site

This generates `app.id` in manifest:

```yaml
app:
  id: ari:cloud:ecosystem::app/12345678-1234-1234-1234-123456789012
```

**Important**: Commit the updated manifest with app ID.

## Step 3: Deploy to Development

### Deploy Command

```bash
forge deploy --environment development
```

**What happens**:
1. Validates manifest
2. Builds backend functions
3. Uploads static resources
4. Deploys to Forge infrastructure

**Output**:
```
Deploying your app to development environment...
✔ Deployed
✔ Static resources deployed

Deployed to development environment
```

### Check Deployment

```bash
forge deploy status --environment development
```

## Step 4: Install App

### First Installation

```bash
forge install --environment development --site your-site.atlassian.net
```

**Prompts**:
- Confirm permissions
- Select installation site

**Output**:
```
Installing app on your-site.atlassian.net...
✔ App installed
```

### Verify Installation

Navigate to JIRA and verify modules appear:
- **Issue panels**: Open any issue, check sidebar
- **Global pages**: Check Apps menu in navigation
- **Admin pages**: Check Settings → Apps → Manage apps

## Step 5: View Logs

### Real-Time Logs

```bash
forge logs --tail --environment development
```

Shows live logs as app executes.

### Filter Logs

```bash
# Specific function
forge logs --function=my-resolver --environment development

# Limit output
forge logs --limit=100 --environment development

# Search logs
forge logs --grep="error" --environment development
```

## Step 6: Update Deployment

When making changes:

```bash
# 1. Build frontend (if changed)
cd src/frontend/module-name
pnpm build

# 2. Deploy
cd ../../..
forge deploy --environment development

# 3. Upgrade installation (if manifest changed)
forge install --upgrade --environment development
```

**Note**: Static resource changes auto-update. Manifest changes require upgrade.

## Step 7: Deploy to Staging

### Create Staging Environment

```bash
forge environments create staging
```

### Deploy

```bash
# Build frontend
cd src/frontend/module-name
pnpm build

# Deploy to staging
cd ../../..
forge deploy --environment staging

# Install on staging site
forge install --environment staging --site staging-site.atlassian.net
```

### Test Staging

Perform full QA testing:
- Test all modules
- Test all user flows
- Check performance
- Verify permissions
- Test error handling

## Step 8: Deploy to Production

### Final Checks

```bash
# All tests pass
pnpm test

# Build is clean
pnpm build

# No linting errors
pnpm lint

# TypeScript clean
pnpm type-check
```

### Create Production Environment

```bash
forge environments create production
```

### Deploy to Production

```bash
# Build frontend
cd apps/your-app/src/frontend/module-name
pnpm build

# Deploy
cd ../../..
forge deploy --environment production
```

**Critical**: Review deployment carefully.

### Install on Production Sites

```bash
forge install --environment production --site production-site.atlassian.net
```

### Announce to Users

Notify users of deployment:
- Release notes
- New features
- Breaking changes
- Migration guide (if needed)

## Step 9: Monitor Production

### Check Logs

```bash
forge logs --tail --environment production
```

Monitor for errors or issues.

### Check Installation Health

```bash
forge install list --environment production
```

Shows all sites with app installed.

## Rollback

If issues occur in production:

### Redeploy Previous Version

```bash
# Checkout previous git commit
git checkout <previous-commit>

# Deploy
forge deploy --environment production

# Upgrade installations
forge install --upgrade --environment production
```

### Uninstall if Critical

```bash
forge uninstall --environment production --site site.atlassian.net
```

## Environment Management

### List Environments

```bash
forge environments list
```

### Switch Environment

```bash
# Set default environment
forge settings set default-environment staging

# Or use --environment flag
forge deploy --environment development
```

### Delete Environment

```bash
forge environments delete staging
```

## CI/CD Integration

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy to Forge

on:
  push:
    branches:
      - main  # Production
      - staging  # Staging

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v3
        with:
          version: 9.15.9

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install

      - name: Run tests
        run: pnpm test

      - name: Build
        run: pnpm build

      - name: Install Forge CLI
        run: npm install -g @forge/cli

      - name: Forge Login
        run: echo ${{ secrets.FORGE_API_TOKEN }} | forge login --no-prompt

      - name: Deploy to Production
        if: github.ref == 'refs/heads/main'
        run: |
          cd apps/your-app
          forge deploy --environment production --no-verify

      - name: Deploy to Staging
        if: github.ref == 'refs/heads/staging'
        run: |
          cd apps/your-app
          forge deploy --environment staging --no-verify
```

### Setup Secrets

In GitHub repository settings:
1. Go to Settings → Secrets → Actions
2. Add `FORGE_API_TOKEN`
3. Generate token: `forge settings set api-token`

## Permissions Management

### Review Required Permissions

```yaml
permissions:
  scopes:
    - read:jira-work
    - write:jira-work  # Only if needed
    - storage:app
```

**Best Practice**: Request minimum permissions needed.

### Permission Changes

When adding permissions:

```bash
# Update manifest with new permissions

# Deploy
forge deploy --environment production

# Upgrade (users must re-approve)
forge install --upgrade --environment production
```

Users will see permission approval dialog.

## Version Management

### Semantic Versioning

Update `package.json`:

```json
{
  "version": "1.2.3"  // MAJOR.MINOR.PATCH
}
```

- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes

### Tag Releases

```bash
git tag -a v1.2.3 -m "Release version 1.2.3"
git push origin v1.2.3
```

## Monitoring and Debugging

### Check App Status

```bash
forge deploy status --environment production
```

### View Installations

```bash
forge install list --environment production
```

### Debug Logs

```bash
# Real-time logs
forge logs --tail --environment production

# Error logs only
forge logs --grep="error" --environment production

# Specific function
forge logs --function=my-resolver --environment production
```

### Performance Monitoring

Monitor in logs:
- Response times
- Error rates
- Storage usage
- API rate limits

## Troubleshooting

### Deployment Fails

**Problem**: Deployment fails with error

**Solutions**:
1. Check manifest: `forge lint`
2. Verify build output exists
3. Check network connection
4. Retry deployment

### Module Not Appearing

**Problem**: Module doesn't show in JIRA

**Solutions**:
1. Verify manifest syntax
2. Check module configuration
3. Upgrade installation: `forge install --upgrade`
4. Clear browser cache
5. Check permissions

### Functions Not Executing

**Problem**: Resolver not called

**Solutions**:
1. Check function handler path
2. Verify function export in `index.ts`
3. Check Forge logs for errors
4. Redeploy app

### Permission Errors

**Problem**: API calls fail with 403

**Solutions**:
1. Add required scope to manifest
2. Redeploy
3. Upgrade installation
4. Users re-approve permissions

## Best Practices

### Development Workflow

```
┌─────────────┐
│   Develop   │  ← forge tunnel
└──────┬──────┘
       │
       ▼
┌─────────────┐
│    Test     │  ← pnpm test
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Deploy    │  ← forge deploy --environment development
│     Dev     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Deploy    │  ← forge deploy --environment staging
│   Staging   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Deploy    │  ← forge deploy --environment production
│ Production  │
└─────────────┘
```

### Pre-Deployment

- [ ] All tests passing
- [ ] Build succeeds
- [ ] Linting passes
- [ ] Type checking passes
- [ ] Tested with `forge tunnel`
- [ ] Frontend built
- [ ] Manifest validated
- [ ] Changelog updated
- [ ] Version bumped

### Post-Deployment

- [ ] Verify modules appear
- [ ] Check logs for errors
- [ ] Test critical user flows
- [ ] Monitor for 24 hours
- [ ] Update documentation
- [ ] Notify users

## Common Commands Reference

```bash
# Login
forge login

# Register new app
forge register

# Deploy
forge deploy --environment <env>

# Install
forge install --environment <env> --site <site>

# Upgrade
forge install --upgrade --environment <env>

# Uninstall
forge uninstall --environment <env> --site <site>

# Logs
forge logs --tail --environment <env>

# Tunnel (development)
forge tunnel

# Status
forge deploy status --environment <env>

# List installations
forge install list --environment <env>

# Environments
forge environments list
forge environments create <name>
forge environments delete <name>

# Lint
forge lint

# Who am I
forge whoami
```

## Resources

- [Forge CLI Reference](https://developer.atlassian.com/platform/forge/cli-reference/)
- [Forge Deployment Guide](https://developer.atlassian.com/platform/forge/deploying-your-app/)
- [Forge Environments](https://developer.atlassian.com/platform/forge/environments/)
- [App Distribution](https://developer.atlassian.com/platform/forge/distribution-and-licensing/)

## Summary

Deployment workflow:

1. **Develop** with `forge tunnel`
2. **Test** thoroughly (`pnpm test`)
3. **Build** frontend
4. **Validate** manifest (`forge lint`)
5. **Deploy** to development
6. **Test** in real JIRA
7. **Deploy** to staging (optional)
8. **QA** test on staging
9. **Deploy** to production
10. **Monitor** logs and usage

**Always**: Test → Build → Validate → Deploy → Monitor
