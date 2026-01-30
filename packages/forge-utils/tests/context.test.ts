import { describe, expect, it } from 'vitest';
import type { ForgeContext } from '@jira-starter/types';
import {
  isValidContext,
  getUserId,
  getCloudId,
  getLocale,
  getTimezone,
  getUserScopedKey,
  getCloudScopedKey,
} from '../src/context';

describe('context utilities', () => {
  const validContext: ForgeContext = {
    accountId: '5b10a2844c20165700ede21g',
    cloudId: 'abc123',
    locale: 'en-US',
    timezone: 'America/New_York',
  };

  describe('isValidContext', () => {
    it('should return true for valid context', () => {
      expect(isValidContext(validContext)).toBe(true);
    });

    it('should return false for missing accountId', () => {
      const invalid = { ...validContext, accountId: '' };
      expect(isValidContext(invalid)).toBe(false);
    });

    it('should return false for missing cloudId', () => {
      const invalid = { ...validContext, cloudId: '' };
      expect(isValidContext(invalid)).toBe(false);
    });

    it('should return false for missing locale', () => {
      const invalid = { ...validContext, locale: '' };
      expect(isValidContext(invalid)).toBe(false);
    });

    it('should return false for missing timezone', () => {
      const invalid = { ...validContext, timezone: '' };
      expect(isValidContext(invalid)).toBe(false);
    });

    it('should return false for partial context', () => {
      const partial: Partial<ForgeContext> = { accountId: 'user1' };
      expect(isValidContext(partial)).toBe(false);
    });

    it('should handle optional installContext', () => {
      const withInstall = { ...validContext, installContext: 'some-context' };
      expect(isValidContext(withInstall)).toBe(true);
    });
  });

  describe('getUserId', () => {
    it('should return account ID from context', () => {
      expect(getUserId(validContext)).toBe('5b10a2844c20165700ede21g');
    });
  });

  describe('getCloudId', () => {
    it('should return cloud ID from context', () => {
      expect(getCloudId(validContext)).toBe('abc123');
    });
  });

  describe('getLocale', () => {
    it('should return locale from context', () => {
      expect(getLocale(validContext)).toBe('en-US');
    });
  });

  describe('getTimezone', () => {
    it('should return timezone from context', () => {
      expect(getTimezone(validContext)).toBe('America/New_York');
    });
  });

  describe('getUserScopedKey', () => {
    it('should create user-scoped key', () => {
      const key = getUserScopedKey(validContext, 'settings');
      expect(key).toBe('user:5b10a2844c20165700ede21g:settings');
    });

    it('should handle different keys', () => {
      const key1 = getUserScopedKey(validContext, 'preferences');
      const key2 = getUserScopedKey(validContext, 'data');

      expect(key1).toBe('user:5b10a2844c20165700ede21g:preferences');
      expect(key2).toBe('user:5b10a2844c20165700ede21g:data');
    });
  });

  describe('getCloudScopedKey', () => {
    it('should create cloud-scoped key', () => {
      const key = getCloudScopedKey(validContext, 'config');
      expect(key).toBe('cloud:abc123:config');
    });

    it('should handle different keys', () => {
      const key1 = getCloudScopedKey(validContext, 'settings');
      const key2 = getCloudScopedKey(validContext, 'cache');

      expect(key1).toBe('cloud:abc123:settings');
      expect(key2).toBe('cloud:abc123:cache');
    });
  });
});
