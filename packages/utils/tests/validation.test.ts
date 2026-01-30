import { describe, expect, it } from 'vitest';
import { isValidEmail, isValidUrl, isDefined, isEmpty, isValidJiraKey } from '../src/validation';

describe('validation utilities', () => {
  describe('isValidEmail', () => {
    it('should return true for valid email addresses', () => {
      expect(isValidEmail('user@example.com')).toBe(true);
      expect(isValidEmail('test.user@example.com')).toBe(true);
      expect(isValidEmail('user+tag@example.co.uk')).toBe(true);
    });

    it('should return false for invalid email addresses', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('invalid@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('user@example')).toBe(false);
      expect(isValidEmail('')).toBe(false);
      expect(isValidEmail('user @example.com')).toBe(false);
    });
  });

  describe('isValidUrl', () => {
    it('should return true for valid URLs', () => {
      expect(isValidUrl('https://example.com')).toBe(true);
      expect(isValidUrl('http://example.com')).toBe(true);
      expect(isValidUrl('http://localhost:3000')).toBe(true);
      expect(isValidUrl('https://example.com/path?query=value')).toBe(true);
    });

    it('should return false for invalid URLs', () => {
      expect(isValidUrl('not a url')).toBe(false);
      expect(isValidUrl('example.com')).toBe(false);
      expect(isValidUrl('')).toBe(false);
      expect(isValidUrl('://invalid')).toBe(false);
    });
  });

  describe('isDefined', () => {
    it('should return true for defined values', () => {
      expect(isDefined('hello')).toBe(true);
      expect(isDefined(0)).toBe(true);
      expect(isDefined(false)).toBe(true);
      expect(isDefined('')).toBe(true);
      expect(isDefined([])).toBe(true);
      expect(isDefined({})).toBe(true);
    });

    it('should return false for null and undefined', () => {
      expect(isDefined(null)).toBe(false);
      expect(isDefined(undefined)).toBe(false);
    });

    it('should narrow types correctly', () => {
      const value: string | null = 'test';
      if (isDefined(value)) {
        const narrowed: string = value; // Should not error
        expect(narrowed).toBe('test');
      }
    });
  });

  describe('isEmpty', () => {
    it('should return true for empty values', () => {
      expect(isEmpty('')).toBe(true);
      expect(isEmpty('  ')).toBe(true);
      expect(isEmpty(null)).toBe(true);
      expect(isEmpty(undefined)).toBe(true);
      expect(isEmpty([])).toBe(true);
      expect(isEmpty({})).toBe(true);
    });

    it('should return false for non-empty values', () => {
      expect(isEmpty('hello')).toBe(false);
      expect(isEmpty('  hello  ')).toBe(false);
      expect(isEmpty([1, 2, 3])).toBe(false);
      expect(isEmpty({ a: 1 })).toBe(false);
      expect(isEmpty(0)).toBe(false);
      expect(isEmpty(false)).toBe(false);
    });
  });

  describe('isValidJiraKey', () => {
    it('should return true for valid JIRA keys', () => {
      expect(isValidJiraKey('PROJ-123')).toBe(true);
      expect(isValidJiraKey('ABC-1')).toBe(true);
      expect(isValidJiraKey('PROJECT-9999')).toBe(true);
      expect(isValidJiraKey('A1-100')).toBe(true);
    });

    it('should return false for invalid JIRA keys', () => {
      expect(isValidJiraKey('invalid')).toBe(false);
      expect(isValidJiraKey('PROJ_123')).toBe(false);
      expect(isValidJiraKey('proj-123')).toBe(false);
      expect(isValidJiraKey('PROJ-')).toBe(false);
      expect(isValidJiraKey('-123')).toBe(false);
      expect(isValidJiraKey('')).toBe(false);
      expect(isValidJiraKey('123-PROJ')).toBe(false);
    });
  });
});
