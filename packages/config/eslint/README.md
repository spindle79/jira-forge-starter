# @jira-starter/config-eslint

Shared ESLint configurations for the JIRA starter framework.

## Configurations

### index.js
Base ESLint configuration for TypeScript projects.

**Features**:
- TypeScript parser and plugin
- Strict no-explicit-any enforcement
- Consistent type imports
- Unused variable detection
- Prettier integration

### react.js
Extends base configuration with React-specific rules.

**Features**:
- React and React Hooks plugins
- Auto-detection of React version
- Hooks rules enforcement
- No React import required (React 19+)

## Usage

### For Node.js/Backend Projects

Create `.eslintrc.js`:

```javascript
module.exports = {
  extends: ['@jira-starter/config-eslint'],
};
```

### For React Projects

Create `.eslintrc.js`:

```javascript
module.exports = {
  extends: ['@jira-starter/config-eslint/react'],
};
```

## Rules

### TypeScript

- **no-explicit-any**: Error - Prevents use of `any` type
- **consistent-type-imports**: Error - Enforces `import type` for types
- **no-unused-vars**: Error - Catches unused variables (ignores `_` prefix)

### React

- **react-in-jsx-scope**: Off - Not needed in React 19+
- **prop-types**: Off - Using TypeScript instead
- **rules-of-hooks**: Error - Enforces React Hooks rules
- **exhaustive-deps**: Warn - Warns about missing dependencies in hooks
