# Forge MCP Usage Guide

This repository has the Forge MCP (Model Context Protocol) server installed, which provides access to official Atlassian Forge documentation and helps validate manifest structures.

## Configuration

The Forge MCP is configured in `mcp.json`:

```json
{
  "mcpServers": {
    "forge-knowledge": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://mcp.atlassian.com/v1/forge/mcp"
      ]
    }
  }
}
```

## What the Forge MCP Provides

The Forge MCP server provides:
- **Official Documentation**: Direct access to Atlassian Forge documentation
- **Manifest Validation**: Help with validating manifest.yml structures
- **API Reference**: Information about Forge APIs and modules
- **Best Practices**: Recommendations for Forge app development

## When to Use the Forge MCP

Use the Forge MCP when you need to:

1. **Validate manifest structures**: Check if your manifest.yml is correct
2. **Look up module configurations**: Get the exact structure for modules (issue panels, global pages, etc.)
3. **Check API availability**: Verify what Forge APIs are available
4. **Troubleshoot errors**: Get official guidance on Forge-specific errors
5. **Find examples**: Get official examples for specific features

## Forge UI vs Custom UI

**CRITICAL DECISION**: Before creating a Forge app, choose between Forge UI and Custom UI.

### Forge UI (RECOMMENDED for Most Apps)

**What it is**: Declarative UI framework using React-like components from `@forge/ui`

**Advantages**:
- ✅ **No build process** - Just write code and deploy
- ✅ **Simpler setup** - No frontend bundler, no static files
- ✅ **Built-in components** - Dropdowns, buttons, forms, tables all included
- ✅ **Fast development** - `forge tunnel` gives instant updates
- ✅ **Less code** - Everything in one file
- ✅ **Easier debugging** - Server-side rendering means fewer issues

**Disadvantages**:
- ❌ Limited component library (only what Forge UI provides)
- ❌ Less customization (can't use arbitrary React components or CSS)
- ❌ Server-side rendering (slight performance overhead for interactions)

**Example manifest**:
```yaml
app:
  id: ari:cloud:ecosystem::app/[app-id]

modules:
  jira:issuePanel:
    - key: my-panel
      function: main
      title: My Panel
      icon: https://...

function:
  - key: main
    handler: index.run

permissions:
  scopes:
    - read:jira-work
```

**Example code** (`src/index.tsx`):
```tsx
import ForgeUI, { render, IssuePanel, Text, Button } from '@forge/ui';

const App = () => {
  return (
    <>
      <Text>Hello from Forge UI!</Text>
      <Button text="Click me" />
    </>
  );
};

export const run = render(<IssuePanel><App /></IssuePanel>);
```

### Custom UI (Use When You Need Full Control)

**What it is**: Full React apps with Vite bundler, served as static files

**Advantages**:
- ✅ Full React ecosystem (any component library, any CSS framework)
- ✅ Complete design control
- ✅ Client-side rendering (faster interactions after initial load)
- ✅ Can use Tailwind, Material-UI, Ant Design, etc.

**Disadvantages**:
- ❌ **Complex setup** - Requires Vite, build process, static file management
- ❌ **Slower development** - Must rebuild frontend after changes
- ❌ **More code** - Separate frontend and backend
- ❌ **More configuration** - Resources, build scripts, package management

**When to use**:
- Need specific design that Forge UI components can't provide
- Want to use existing React component libraries
- Need complex UI interactions not available in Forge UI
- Building a sophisticated dashboard or data visualization

**Example manifest**:
```yaml
app:
  id: ari:cloud:ecosystem::app/[app-id]
  runtime:
    name: nodejs22.x

modules:
  jira:issuePanel:
    - key: my-panel
      resource: panel-resource
      title: My Panel
      icon: https://...

resources:
  - key: panel-resource
    path: static/issue-panel

permissions:
  scopes:
    - read:jira-work
```

**Note**: With `runtime` specified, modules can have EITHER `function` (backend-rendered) OR `resource` (Custom UI), but NOT both.

### Recommendation

**Start with Forge UI** unless you have a specific reason to use Custom UI. You can always migrate to Custom UI later if you hit limitations.

## Manifest Format Learnings

### Two Manifest Formats for Custom UI

For Custom UI apps specifically, Forge supports two manifest formats:

#### 1. Legacy Format (Simpler, Recommended for Most Apps)

```yaml
app:
  id: ari:cloud:ecosystem::app/[app-id]

modules:
  jira:issuePanel:
    - key: my-panel
      function: panel-resolver
      resource: panel-resource
      title: My Panel
      icon: https://...

function:
  - key: panel-resolver
    handler: index.panelResolver

resources:
  - key: panel-resource
    path: static/issue-panel

permissions:
  scopes:
    - read:jira-work
    - storage:app
```

**Characteristics**:
- No `runtime` property required
- Direct `function:` reference in modules
- Handler path: `index.functionName`
- Simpler structure
- Works with current Forge CLI

#### 2. Runtime-Explicit Format (Newer, More Complex)

```yaml
app:
  id: ari:cloud:ecosystem::app/[app-id]
  runtime:
    name: nodejs20.x

modules:
  jira:issuePanel:
    - key: my-panel
      resource: panel-resource
      resolver:
        function: panel-resolver
      title: My Panel
      icon: https://...

function:
  - key: panel-resolver
    handler: src/index.panelResolver

resources:
  - key: panel-resource
    path: static/issue-panel

permissions:
  scopes:
    - read:jira-work
    - storage:app
```

**Characteristics**:
- Requires `runtime` property in app section
- Uses `resolver: { function: key }` instead of direct `function:`
- Handler path: `src/index.functionName`
- More explicit configuration
- **WARNING**: May have validation issues with current Forge CLI versions

### Recommendation

**Use the Legacy Format** unless you have a specific need for runtime configuration. It's simpler, well-tested, and works reliably with the current Forge CLI.

## Common Manifest Errors

### Error: "document should NOT have additional property 'function'"

**Cause**: Mixing legacy and runtime-explicit formats

**Solution**: Use one format consistently:
- Legacy: Remove `runtime`, use direct `function:` in modules, use `index.handler` paths
- Runtime-explicit: Add `runtime`, use `resolver: { function: }`, use `src/index.handler` paths

### Error: "app must have required property 'runtime'"

**Cause**: Forge CLI version expecting runtime property

**Solutions**:
1. Add `runtime: { name: nodejs20.x }` to app section (may cause other issues)
2. Use legacy format without runtime (recommended)
3. Update Forge CLI to latest version

### Error: "jira:issuePanel required properties are 'function, icon, title, key' or 'icon, resource, title, key'"

**Cause**: Missing required properties in module definition

**Solution**: For Custom UI panels, ensure you have:
- `key` (unique identifier)
- `icon` (icon URL)
- `title` (display title)
- `resource` (path to static files)
- Either `function` (legacy) OR `resolver` (runtime-explicit)

## Integration with Skills

The `/create-forge-app` skill has been updated to use the **legacy manifest format** by default for maximum compatibility.

## Future Updates

As the Forge platform evolves, this document will be updated with:
- New manifest format requirements
- Breaking changes in Forge CLI
- Best practices learned from the Forge MCP
- Official recommendations from Atlassian

## Resources

- [Forge MCP Server](https://mcp.atlassian.com/v1/forge/mcp)
- [Forge Manifest Reference](https://developer.atlassian.com/platform/forge/manifest-reference/)
- [Forge Custom UI](https://developer.atlassian.com/platform/forge/custom-ui/)
