# @jira-starter/forge-utils

Forge-specific utilities for the JIRA starter framework.

## Features

### Storage Utilities

Type-safe wrappers around Forge Storage API with Result pattern:

- **getFromStorage**: Get values from storage
- **setInStorage**: Set values in storage
- **deleteFromStorage**: Delete storage entries
- **getOrSetStorage**: Get or initialize with default
- **listKeys**: List keys by prefix
- **clearStorage**: Clear keys by prefix

### Context Utilities

Helpers for working with Forge context:

- **isValidContext**: Validate Forge context
- **getUserId**: Extract user account ID
- **getCloudId**: Extract cloud ID
- **getLocale**: Extract user locale
- **getTimezone**: Extract user timezone
- **getUserScopedKey**: Create user-scoped storage keys
- **getCloudScopedKey**: Create cloud-scoped storage keys

### Permission Utilities

Permission validation and management:

- **isValidPermission**: Validate Forge permissions
- **groupPermissions**: Group permissions by category
- **hasPermission**: Check for specific permission
- **getMinimumPermissions**: Get required permissions for operations

## Usage

### Storage

```typescript
import { getFromStorage, setInStorage, getOrSetStorage } from '@jira-starter/forge-utils';

// Get with Result pattern
const result = await getFromStorage<UserSettings>('user-settings');
if (result.success) {
  console.log('Settings:', result.data);
} else {
  console.error('Error:', result.error);
}

// Set value
await setInStorage('user-settings', { theme: 'dark' });

// Get or initialize
const counter = await getOrSetStorage('counter', 0);
```

### Context

```typescript
import {
  isValidContext,
  getUserId,
  getUserScopedKey
} from '@jira-starter/forge-utils';
import type { ForgeContext } from '@jira-starter/types';

export async function resolver(req: { context: ForgeContext }) {
  const { context } = req;

  if (!isValidContext(context)) {
    throw new Error('Invalid context');
  }

  const userId = getUserId(context);
  const storageKey = getUserScopedKey(context, 'settings');

  // Use user-specific storage
  await storage.set(storageKey, userSettings);
}
```

### Permissions

```typescript
import {
  hasPermission,
  getMinimumPermissions
} from '@jira-starter/forge-utils';
import type { ForgePermission } from '@jira-starter/types';

const permissions: ForgePermission[] = ['read:jira-work', 'storage:app'];

// Check permission
if (hasPermission(permissions, 'read:jira-work')) {
  // Can read JIRA data
}

// Get required permissions for operation
const required = getMinimumPermissions('modify-issues');
// Returns: ['read:jira-work', 'write:jira-work']
```

## Result Pattern

All storage operations use the Result pattern from `@jira-starter/types`:

```typescript
type Result<T> =
  | { success: true; data: T }
  | { success: false; error: Error };
```

This provides type-safe error handling without throwing exceptions.

## Testing

```bash
pnpm test        # Run tests
pnpm test:watch  # Watch mode
pnpm type-check  # Type checking
```

## Dependencies

- **@forge/api**: Forge platform APIs
- **@jira-starter/types**: Shared types
- **@jira-starter/utils**: Shared utilities
