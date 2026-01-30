import { describe, expect, it } from 'vitest';
import type { ForgePermission } from '@jira-starter/types';
import {
  isValidPermission,
  groupPermissions,
  hasPermission,
  getMinimumPermissions,
} from '../src/permissions';

describe('permission utilities', () => {
  describe('isValidPermission', () => {
    it('should return true for valid permissions', () => {
      expect(isValidPermission('read:jira-work')).toBe(true);
      expect(isValidPermission('write:jira-work')).toBe(true);
      expect(isValidPermission('read:jira-user')).toBe(true);
      expect(isValidPermission('storage:app')).toBe(true);
      expect(isValidPermission('manage:jira-configuration')).toBe(true);
      expect(isValidPermission('manage:jira-project')).toBe(true);
      expect(isValidPermission('read:jira-expressions:admin')).toBe(true);
    });

    it('should return false for invalid permissions', () => {
      expect(isValidPermission('invalid-permission')).toBe(false);
      expect(isValidPermission('read:invalid')).toBe(false);
      expect(isValidPermission('')).toBe(false);
    });
  });

  describe('groupPermissions', () => {
    it('should group permissions by category', () => {
      const permissions: ForgePermission[] = [
        'read:jira-work',
        'write:jira-work',
        'read:jira-user',
        'storage:app',
      ];

      const grouped = groupPermissions(permissions);

      expect(grouped).toEqual({
        jira: ['read:jira-work', 'write:jira-work', 'read:jira-user'],
        app: ['storage:app'],
      });
    });

    it('should handle single permission', () => {
      const grouped = groupPermissions(['read:jira-work']);
      expect(grouped).toEqual({
        jira: ['read:jira-work'],
      });
    });

    it('should handle empty array', () => {
      const grouped = groupPermissions([]);
      expect(grouped).toEqual({});
    });

    it('should handle management permissions', () => {
      const permissions: ForgePermission[] = [
        'manage:jira-configuration',
        'manage:jira-project',
      ];

      const grouped = groupPermissions(permissions);

      expect(grouped).toEqual({
        jira: ['manage:jira-configuration', 'manage:jira-project'],
      });
    });
  });

  describe('hasPermission', () => {
    const permissions: ForgePermission[] = [
      'read:jira-work',
      'write:jira-work',
      'storage:app',
    ];

    it('should return true for included permission', () => {
      expect(hasPermission(permissions, 'read:jira-work')).toBe(true);
      expect(hasPermission(permissions, 'write:jira-work')).toBe(true);
      expect(hasPermission(permissions, 'storage:app')).toBe(true);
    });

    it('should return false for non-included permission', () => {
      expect(hasPermission(permissions, 'read:jira-user')).toBe(false);
      expect(hasPermission(permissions, 'manage:jira-project')).toBe(false);
    });

    it('should handle empty permissions array', () => {
      expect(hasPermission([], 'read:jira-work')).toBe(false);
    });
  });

  describe('getMinimumPermissions', () => {
    it('should return permissions for read-issues', () => {
      const perms = getMinimumPermissions('read-issues');
      expect(perms).toEqual(['read:jira-work']);
    });

    it('should return permissions for modify-issues', () => {
      const perms = getMinimumPermissions('modify-issues');
      expect(perms).toEqual(['read:jira-work', 'write:jira-work']);
    });

    it('should return permissions for manage-projects', () => {
      const perms = getMinimumPermissions('manage-projects');
      expect(perms).toEqual(['manage:jira-project']);
    });

    it('should return permissions for use-storage', () => {
      const perms = getMinimumPermissions('use-storage');
      expect(perms).toEqual(['storage:app']);
    });
  });
});
