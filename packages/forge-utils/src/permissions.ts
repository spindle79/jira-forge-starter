/**
 * Forge permission utilities
 * @packageDocumentation
 */

import type { ForgePermission } from '@jira-starter/types';

/**
 * Checks if a permission is a valid Forge permission
 * @param permission - The permission to validate
 * @returns True if valid, false otherwise
 *
 * @example
 * ```ts
 * isValidPermission('read:jira-work'); // true
 * isValidPermission('invalid-permission'); // false
 * ```
 */
export function isValidPermission(permission: string): permission is ForgePermission {
  const validPermissions: ForgePermission[] = [
    'read:jira-work',
    'write:jira-work',
    'read:jira-user',
    'storage:app',
    'manage:jira-configuration',
    'manage:jira-project',
    'read:jira-expressions:admin',
  ];

  return validPermissions.includes(permission as ForgePermission);
}

/**
 * Groups permissions by category
 * @param permissions - Array of permissions
 * @returns Permissions grouped by category
 *
 * @example
 * ```ts
 * const grouped = groupPermissions([
 *   'read:jira-work',
 *   'write:jira-work',
 *   'storage:app'
 * ]);
 * // Returns: {
 * //   jira: ['read:jira-work', 'write:jira-work'],
 * //   storage: ['storage:app']
 * // }
 * ```
 */
export function groupPermissions(
  permissions: ForgePermission[]
): Record<string, ForgePermission[]> {
  const groups: Record<string, ForgePermission[]> = {};

  for (const permission of permissions) {
    const category = permission.split(':')[1]?.split('-')[0] ?? 'other';

    if (!groups[category]) {
      groups[category] = [];
    }

    groups[category]!.push(permission);
  }

  return groups;
}

/**
 * Checks if permissions include a specific scope
 * @param permissions - Array of permissions
 * @param scope - Scope to check
 * @returns True if scope is included
 *
 * @example
 * ```ts
 * const perms: ForgePermission[] = ['read:jira-work', 'storage:app'];
 * hasPermission(perms, 'read:jira-work'); // true
 * hasPermission(perms, 'write:jira-work'); // false
 * ```
 */
export function hasPermission(
  permissions: ForgePermission[],
  scope: ForgePermission
): boolean {
  return permissions.includes(scope);
}

/**
 * Gets minimum required permissions for common operations
 * @param operation - The operation type
 * @returns Array of required permissions
 *
 * @example
 * ```ts
 * const perms = getMinimumPermissions('read-issues');
 * // Returns: ['read:jira-work']
 *
 * const perms = getMinimumPermissions('modify-issues');
 * // Returns: ['read:jira-work', 'write:jira-work']
 * ```
 */
export function getMinimumPermissions(
  operation: 'read-issues' | 'modify-issues' | 'manage-projects' | 'use-storage'
): ForgePermission[] {
  const permissionMap: Record<string, ForgePermission[]> = {
    'read-issues': ['read:jira-work'],
    'modify-issues': ['read:jira-work', 'write:jira-work'],
    'manage-projects': ['manage:jira-project'],
    'use-storage': ['storage:app'],
  };

  return permissionMap[operation] ?? [];
}
