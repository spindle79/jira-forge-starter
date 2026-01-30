import { describe, expect, it } from 'vitest';
import {
  truncate,
  capitalize,
  formatCurrency,
  formatRelativeTime,
  slugify,
  pluralize,
} from '../src/formatting';

describe('formatting utilities', () => {
  describe('truncate', () => {
    it('should truncate strings longer than maxLength', () => {
      expect(truncate('Hello World', 8)).toBe('Hello...');
      expect(truncate('Hello World', 5)).toBe('He...');
    });

    it('should not truncate strings shorter than maxLength', () => {
      expect(truncate('Short', 10)).toBe('Short');
      expect(truncate('Hello', 5)).toBe('Hello');
    });

    it('should use custom ellipsis', () => {
      expect(truncate('Hello World', 8, '…')).toBe('Hello W…');
      expect(truncate('Hello World', 10, '---')).toBe('Hello W---');
    });
  });

  describe('capitalize', () => {
    it('should capitalize first letter', () => {
      expect(capitalize('hello')).toBe('Hello');
      expect(capitalize('world')).toBe('World');
    });

    it('should not change already capitalized strings', () => {
      expect(capitalize('Hello')).toBe('Hello');
      expect(capitalize('HELLO')).toBe('HELLO');
    });

    it('should handle empty strings', () => {
      expect(capitalize('')).toBe('');
    });

    it('should handle single character', () => {
      expect(capitalize('a')).toBe('A');
    });
  });

  describe('formatCurrency', () => {
    it('should format USD currency by default', () => {
      const result = formatCurrency(1234.56);
      expect(result).toBe('$1,234.56');
    });

    it('should format different currencies', () => {
      const result = formatCurrency(1234.56, 'EUR', 'de-DE');
      expect(result).toContain('1.234,56');
      expect(result).toContain('€');
    });

    it('should handle zero', () => {
      expect(formatCurrency(0)).toBe('$0.00');
    });

    it('should handle negative amounts', () => {
      const result = formatCurrency(-100);
      expect(result).toContain('-');
      expect(result).toContain('100');
    });
  });

  describe('formatRelativeTime', () => {
    it('should format recent times in seconds', () => {
      const now = new Date();
      const fiveSecondsAgo = new Date(now.getTime() - 5 * 1000);
      const result = formatRelativeTime(fiveSecondsAgo);
      expect(result).toContain('second');
    });

    it('should format times in minutes', () => {
      const now = new Date();
      const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
      const result = formatRelativeTime(fiveMinutesAgo);
      expect(result).toContain('minute');
    });

    it('should format times in hours', () => {
      const now = new Date();
      const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
      const result = formatRelativeTime(twoHoursAgo);
      expect(result).toContain('hour');
    });

    it('should format times in days', () => {
      const now = new Date();
      const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
      const result = formatRelativeTime(twoDaysAgo);
      expect(result).toContain('day');
    });

    it('should format future times', () => {
      const now = new Date();
      const inOneHour = new Date(now.getTime() + 60 * 60 * 1000);
      const result = formatRelativeTime(inOneHour);
      expect(result).toContain('hour');
    });
  });

  describe('slugify', () => {
    it('should convert strings to URL-friendly slugs', () => {
      expect(slugify('Hello World')).toBe('hello-world');
      expect(slugify('Hello   World')).toBe('hello-world');
    });

    it('should remove special characters', () => {
      expect(slugify('Hello World!!!')).toBe('hello-world');
      expect(slugify('Café & Bar')).toBe('cafe-bar');
    });

    it('should handle accented characters', () => {
      expect(slugify('Café')).toBe('cafe');
      expect(slugify('Naïve')).toBe('naive');
    });

    it('should trim leading and trailing hyphens', () => {
      expect(slugify('---Hello---')).toBe('hello');
      expect(slugify('!!!Hello!!!')).toBe('hello');
    });

    it('should handle empty strings', () => {
      expect(slugify('')).toBe('');
    });
  });

  describe('pluralize', () => {
    it('should use singular for count of 1', () => {
      expect(pluralize(1, 'item')).toBe('1 item');
      expect(pluralize(1, 'person', 'people')).toBe('1 person');
    });

    it('should use plural for count other than 1', () => {
      expect(pluralize(0, 'item')).toBe('0 items');
      expect(pluralize(2, 'item')).toBe('2 items');
      expect(pluralize(5, 'item')).toBe('5 items');
    });

    it('should use custom plural form', () => {
      expect(pluralize(2, 'person', 'people')).toBe('2 people');
      expect(pluralize(3, 'child', 'children')).toBe('3 children');
    });

    it('should default to adding "s" for plural', () => {
      expect(pluralize(2, 'cat')).toBe('2 cats');
    });
  });
});
