import { describe, expect, it } from 'vitest';
import { cn } from '../src/cn';

describe('cn utility', () => {
  it('should merge class names', () => {
    expect(cn('class1', 'class2')).toBe('class1 class2');
  });

  it('should handle conditional classes', () => {
    expect(cn('base', true && 'conditional')).toBe('base conditional');
    expect(cn('base', false && 'conditional')).toBe('base');
  });

  it('should handle object syntax', () => {
    expect(cn({ active: true, disabled: false })).toBe('active');
    expect(cn('base', { active: true })).toBe('base active');
  });

  it('should handle arrays', () => {
    expect(cn(['class1', 'class2'])).toBe('class1 class2');
    expect(cn(['class1'], 'class2')).toBe('class1 class2');
  });

  it('should merge Tailwind classes correctly', () => {
    // Later class wins for conflicting Tailwind utilities
    expect(cn('px-4', 'px-8')).toBe('px-8');
    expect(cn('text-sm', 'text-lg')).toBe('text-lg');
    expect(cn('bg-red-500', 'bg-blue-500')).toBe('bg-blue-500');
  });

  it('should handle mixed inputs', () => {
    const result = cn(
      'base',
      true && 'conditional',
      { active: true, disabled: false },
      ['array', 'classes'],
      'px-4',
      'px-8'
    );
    expect(result).toBe('base conditional active array classes px-8');
  });

  it('should handle empty inputs', () => {
    expect(cn()).toBe('');
    expect(cn('')).toBe('');
    expect(cn(undefined)).toBe('');
    expect(cn(null)).toBe('');
  });

  it('should preserve non-conflicting classes', () => {
    expect(cn('px-4 py-2', 'bg-blue-500')).toBe('px-4 py-2 bg-blue-500');
  });

  it('should handle complex Tailwind merging', () => {
    expect(cn('hover:px-4', 'hover:px-8')).toBe('hover:px-8');
    expect(cn('dark:bg-gray-800', 'dark:bg-gray-900')).toBe('dark:bg-gray-900');
  });
});
