# AI Skills for JIRA Apps Starter Framework

This directory contains AI-powered development skills for rapid, high-quality development of JIRA Forge apps. Each skill is designed to be invoked by AI assistants to automate common development tasks.

## What are Skills?

Skills are structured instructions that guide AI assistants through complex, multi-step development tasks. Each skill:

- **Automates repetitive tasks** - Reduces manual work for common operations
- **Enforces standards** - Follows project coding standards and patterns
- **Ensures consistency** - Uses established patterns from the framework
- **Includes validation** - Checks for errors and runs tests
- **Provides context** - References relevant documentation and examples

## Available Skills

| Skill | Description | Use When |
|-------|-------------|----------|
| [`create-forge-app`](#create-forge-app) | Create new Forge app from scratch | Starting a new JIRA app project |
| [`add-app-feature`](#add-app-feature) | Add features to existing Forge app | Extending app with new modules/capabilities |
| [`add-forge-module`](#add-forge-module) | Create new Forge module | Adding issue panel, global page, etc. |
| [`add-component`](#add-component) | Create React component | Building new UI component |
| [`add-resolver`](#add-resolver) | Create Forge resolver | Adding backend function |
| [`add-test`](#add-test) | Add comprehensive tests | Writing tests for existing code |
| [`deploy-app`](#deploy-app) | Deploy Forge app | Deploying to dev/staging/production |

## How to Use Skills

### Invoking a Skill

Skills are invoked using slash commands or direct requests:

```
/add-forge-module issue-panel my-analytics-panel
```

Or:

```
Create a new issue panel called analytics-panel
```

The AI assistant will:
1. Read the skill instructions
2. Ask clarifying questions if needed
3. Execute the workflow
4. Validate the result
5. Report completion

### Skill Arguments

Some skills accept arguments to customize behavior:

```
/add-forge-module <type> <name>
/add-component <name> [type]
/add-test <file-path>
```

## Skill Details

### create-forge-app

**Purpose**: Create a complete new Forge app from scratch with all necessary files and configuration

**Usage**:
```
/create-forge-app <app-name>
```

Or natural language:
```
Create a new Forge app called "analytics-tracker" with an issue panel and global page
```

**Parameters**:
- `app-name` - Name for the app (kebab-case)
- `modules` - Modules to include (issue-panel, global-page, etc.)
- `features` - Framework features to integrate

**Example**:
```
/create-forge-app time-tracker
```

**What It Does**:
1. Asks clarifying questions (modules, permissions, features)
2. Creates directory structure in `apps/<app-name>/`
3. Generates `manifest.yml` with requested modules
4. Creates backend resolver functions in `src/index.ts`
5. Sets up Custom UI frontend(s) with Vite
6. Configures package.json and build scripts
7. Creates comprehensive README
8. Provides deployment instructions

**Features You Can Request**:
- JIRA API integration (`useIssue`, `useProject` hooks)
- Atlassian Design System components
- TanStack Query for data fetching
- Forge Storage integration
- External API calls
- Webhooks and scheduled jobs

**References**:
- [Workflow: Creating a Forge App](../.ai/workflows/creating-forge-app.md)
- [Forge Guide](../.ai/forge-guide.md)

---

### add-app-feature

**Purpose**: Add new features or modules to an existing Forge app

**Usage**:
```
/add-app-feature <feature-name> to <app-name>
```

Or natural language:
```
Add a webhook to my analytics-tracker app
Add JIRA API integration to my-first-app
Add a global page to the time-tracker app
```

**Feature Types**:
- **New Modules**: issue-panel, global-page, project-page, admin-page, webtrigger, trigger
- **Integrations**: JIRA API, UI components, utilities
- **Capabilities**: Storage, external APIs, scheduled jobs

**Example**:
```
/add-app-feature webhook to time-tracker
```

**What It Does**:
1. Verifies app exists
2. Asks clarifying questions based on feature type
3. Updates `manifest.yml` (if needed)
4. Adds resolver functions to `src/index.ts`
5. Creates frontend (for UI modules)
6. Updates package.json dependencies
7. Updates README documentation
8. Provides testing instructions

**Common Feature Additions**:
- Add webhook for external integrations
- Add scheduled job for periodic tasks
- Add storage for persisting data
- Add new UI module (panel, page)
- Add framework integrations

**References**:
- [Forge Guide](../.ai/forge-guide.md)
- [Workflow: Adding a Forge Module](../.ai/workflows/adding-forge-module.md)

---

### add-forge-module

**Purpose**: Create a new Forge module (issue panel, global page, project page, etc.)

**Usage**:
```
/add-forge-module <module-type> <module-name>
```

**Module Types**:
- `issue-panel` - Panel in issue sidebar
- `global-page` - Standalone page
- `project-page` - Project sidebar page
- `admin-page` - Admin settings page
- `webtrigger` - HTTP webhook
- `trigger` - Scheduled job

**Example**:
```
/add-forge-module issue-panel analytics-panel
```

**What It Does**:
1. Asks clarifying questions (app location, permissions needed)
2. Updates `manifest.yml`
3. Creates resolver function
4. Creates Custom UI frontend with Vite
5. Sets up build configuration
6. Adds tests
7. Builds and validates

**References**:
- [Workflow: Adding a Forge Module](../.ai/workflows/adding-forge-module.md)
- [Forge Guide](../.ai/forge-guide.md)

---

### add-component

**Purpose**: Create a new React component in `@jira-starter/ui`

**Usage**:
```
/add-component <component-name> [type]
```

**Component Types**:
- `atlaskit-wrapper` - Wrapper around Atlaskit component
- `jira-specific` - JIRA entity component (default)
- `utility` - Helper component
- `layout` - Layout component

**Example**:
```
/add-component CommentCard jira-specific
```

**What It Does**:
1. Asks about component purpose and props
2. Creates component directory
3. Defines TypeScript interfaces
4. Implements component with Atlaskit/Tailwind
5. Adds accessibility features
6. Creates comprehensive tests (90%+ coverage)
7. Updates package exports
8. Updates README

**References**:
- [Workflow: Adding a Component](../.ai/workflows/adding-component.md)
- [Coding Standards](../.ai/coding-standards.md)

---

### add-resolver

**Purpose**: Create a Forge resolver function for backend logic

**Usage**:
```
/add-resolver <resolver-name>
```

**Example**:
```
/add-resolver getIssueAnalytics
```

**What It Does**:
1. Asks about resolver purpose and parameters
2. Creates resolver function with ForgeContext typing
3. Implements with Result pattern
4. Adds error handling
5. Creates comprehensive tests
6. Adds to manifest function list
7. Exports from index

**References**:
- [Forge Guide](../.ai/forge-guide.md)
- [Coding Standards](../.ai/coding-standards.md)

---

### add-test

**Purpose**: Add comprehensive tests for existing code

**Usage**:
```
/add-test <file-path>
```

**Example**:
```
/add-test packages/utils/src/validation.ts
```

**What It Does**:
1. Analyzes target file
2. Identifies functions to test
3. Creates test file
4. Writes comprehensive tests:
   - Happy path tests
   - Edge case tests
   - Error handling tests
   - Type guard tests (if applicable)
5. Runs tests and checks coverage
6. Ensures coverage thresholds met

**References**:
- [Testing Guide](../.ai/testing-guide.md)
- [Coding Standards](../.ai/coding-standards.md)

---

### deploy-app

**Purpose**: Deploy Forge app to specified environment

**Usage**:
```
/deploy-app [environment]
```

**Environments**:
- `development` (default) - Dev environment
- `staging` - Staging environment
- `production` - Production environment

**Example**:
```
/deploy-app production
```

**What It Does**:
1. Runs pre-deployment checks:
   - Tests pass
   - Build succeeds
   - Linting passes
   - Type checking passes
2. Builds frontend(s)
3. Validates manifest
4. Deploys to Forge
5. Shows deployment status
6. Provides next steps

**References**:
- [Workflow: Deploying an App](../.ai/workflows/deploying-app.md)
- [Forge Guide](../.ai/forge-guide.md)

---

## Creating Custom Skills

You can create custom skills for your specific needs:

### Skill Template

```markdown
# Skill: skill-name

Brief description of what this skill does.

## Usage

How to invoke this skill with examples.

## Parameters

List of parameters and their descriptions.

## What This Skill Does

Step-by-step breakdown of the workflow.

## Instructions for AI

Detailed instructions for the AI assistant to follow:

1. First step with specifics
2. Second step with examples
3. Validation steps
4. Completion criteria

## References

Links to relevant documentation.

## Example Output

What the result should look like.
```

### Best Practices for Skills

1. **Be specific** - Provide exact file paths and code patterns
2. **Include validation** - Always verify the result
3. **Reference docs** - Link to relevant coding standards
4. **Handle errors** - Anticipate common issues
5. **Ask questions** - Clarify ambiguous requirements
6. **Test thoroughly** - Run tests and build
7. **Document changes** - Update READMEs and docs

## Workflow Integration

Skills integrate with the development workflow:

```
┌─────────────────┐
│  User Request   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  AI Invokes     │
│     Skill       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Skill Asks     │
│   Questions     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Skill Executes │
│    Workflow     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Skill          │
│  Validates      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Reports        │
│  Completion     │
└─────────────────┘
```

## Skill Development Guidelines

### When to Create a Skill

Create a skill when:
- Task is performed frequently (>3 times)
- Task has >5 steps
- Task requires following specific patterns
- Task needs validation
- Task is error-prone

### Skill Structure

1. **Header** - Title and description
2. **Usage** - How to invoke
3. **Parameters** - Required and optional args
4. **Workflow** - Step-by-step process
5. **Validation** - How to verify success
6. **References** - Related documentation
7. **Examples** - Real-world usage

### Testing Skills

Test skills by:
1. Having AI assistant execute skill
2. Verifying all steps complete
3. Checking output quality
4. Validating against standards
5. Running automated tests
6. Reviewing generated code

## Common Patterns

### Asking Clarifying Questions

```markdown
## Questions to Ask

Before proceeding, ask the user:

1. **App location**: Which app should this be added to?
   - apps/hello-world
   - apps/issue-panel-app

2. **Permissions**: What JIRA permissions are needed?
   - read:jira-work
   - write:jira-work
   - storage:app

3. **Module type**: What type of module?
   - Issue panel
   - Global page
```

### File Creation Pattern

```markdown
## Creating Files

1. Create directory structure:
   ```bash
   mkdir -p path/to/component
   ```

2. Create files:
   - `Component.tsx` - Main component
   - `Component.types.ts` - Type definitions
   - `index.ts` - Exports

3. Implement following patterns from:
   - [Coding Standards](../.ai/coding-standards.md)
   - [Existing examples](packages/ui/src/components/)
```

### Validation Pattern

```markdown
## Validation Steps

After implementation:

1. **Build**: Run `pnpm build`
   - Must succeed without errors

2. **Test**: Run `pnpm test`
   - All tests must pass
   - Coverage must meet thresholds

3. **Lint**: Run `pnpm lint`
   - No errors or warnings

4. **Type Check**: Run `pnpm type-check`
   - No TypeScript errors
```

## Troubleshooting

### Skill Fails to Execute

**Problem**: AI doesn't follow skill instructions

**Solutions**:
1. Verify skill format is correct
2. Make instructions more specific
3. Add examples
4. Break into smaller steps

### Skill Produces Incorrect Output

**Problem**: Generated code doesn't match standards

**Solutions**:
1. Reference specific examples
2. Include code templates
3. Add validation steps
4. Link to coding standards

### Skill Asks Too Many Questions

**Problem**: Skill overwhelms user with questions

**Solutions**:
1. Use sensible defaults
2. Make questions optional
3. Infer from context
4. Group related questions

## Resources

- [Project Context](../.ai/project-context.md)
- [Coding Standards](../.ai/coding-standards.md)
- [Testing Guide](../.ai/testing-guide.md)
- [Forge Guide](../.ai/forge-guide.md)
- [Workflows](../.ai/workflows/)

## Contributing

To add or improve skills:

1. Create skill file in `.skills/`
2. Follow skill template
3. Reference existing documentation
4. Test with AI assistant
5. Update this README
6. Submit for review

## Summary

AI skills enable:

- **Rapid development** - Automate common tasks
- **Consistency** - Follow established patterns
- **Quality** - Enforce standards and tests
- **Learning** - Document best practices
- **Efficiency** - Reduce manual work

Use skills to build high-quality JIRA apps faster.
