/**
 * Class name utilities for Tailwind CSS
 * @packageDocumentation
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges class names with Tailwind CSS classes
 * Combines clsx for conditional classes and tailwind-merge for deduplication
 *
 * @param inputs - Class name values to merge
 * @returns Merged class name string
 *
 * @example
 * ```ts
 * // Basic usage
 * cn('px-4 py-2', 'bg-blue-500'); // 'px-4 py-2 bg-blue-500'
 *
 * // Tailwind class deduplication (later wins)
 * cn('px-4', 'px-8'); // 'px-8'
 * cn('text-sm', 'text-lg'); // 'text-lg'
 *
 * // Conditional classes
 * cn('text-sm', isActive && 'font-bold'); // 'text-sm font-bold' or 'text-sm'
 * cn('text-sm', { 'font-bold': isActive }); // 'text-sm font-bold' or 'text-sm'
 *
 * // Array support
 * cn(['px-4', 'py-2'], 'bg-blue-500'); // 'px-4 py-2 bg-blue-500'
 *
 * // Complex example
 * cn(
 *   'base-class',
 *   condition && 'conditional-class',
 *   { 'active': isActive, 'disabled': isDisabled },
 *   ['array', 'of', 'classes']
 * );
 * ```
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
