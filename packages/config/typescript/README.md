# @jira-starter/config-typescript

Shared TypeScript configurations for the JIRA starter framework.

## Configurations

### base.json
Base TypeScript configuration with strict mode and modern ECMAScript features.

- **Target**: ES2022
- **Module**: ESNext with Bundler resolution
- **Strict mode**: Enabled with comprehensive checks
- **Features**: Declaration maps, source maps, incremental compilation

### react.json
Extends base with React-specific settings.

- **JSX**: react-jsx (React 19+)
- **DOM types**: Includes DOM and DOM.Iterable libraries

### node.json
Extends base with Node.js-specific settings.

- **Module**: CommonJS
- **Resolution**: Node module resolution

## Usage

In your package's `tsconfig.json`:

```json
{
  "extends": "@jira-starter/config-typescript/react.json",
  "compilerOptions": {
    "outDir": "./dist"
  },
  "include": ["src"]
}
```

## Features

- Strict type checking (`noUncheckedIndexedAccess`, `strict`)
- Unused variable detection
- Switch case fallthrough protection
- Consistent casing enforcement
- Declaration and source map generation
