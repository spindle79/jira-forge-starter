/**
 * Async utilities
 * @packageDocumentation
 */

/**
 * Delays execution for a specified number of milliseconds
 * @param ms - Milliseconds to delay
 * @returns Promise that resolves after the delay
 *
 * @example
 * ```ts
 * await delay(1000); // Wait 1 second
 * console.log('Executed after 1 second');
 * ```
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retries an async function with exponential backoff
 * @param fn - The async function to retry
 * @param options - Retry options
 * @returns Promise with the result
 *
 * @example
 * ```ts
 * const result = await retry(
 *   async () => fetch('/api/data'),
 *   { maxAttempts: 3, baseDelay: 1000 }
 * );
 * ```
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    maxAttempts?: number;
    baseDelay?: number;
    maxDelay?: number;
  } = {}
): Promise<T> {
  const { maxAttempts = 3, baseDelay = 1000, maxDelay = 10000 } = options;

  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt === maxAttempts) {
        throw lastError;
      }

      const delayMs = Math.min(baseDelay * Math.pow(2, attempt - 1), maxDelay);
      await delay(delayMs);
    }
  }

  throw lastError ?? new Error('Retry failed');
}

/**
 * Adds a timeout to a promise
 * @param promise - The promise to add timeout to
 * @param ms - Timeout in milliseconds
 * @param errorMessage - Error message for timeout
 * @returns Promise that rejects on timeout
 *
 * @example
 * ```ts
 * const result = await timeout(
 *   fetch('/api/slow'),
 *   5000,
 *   'Request timed out'
 * );
 * ```
 */
export async function timeout<T>(
  promise: Promise<T>,
  ms: number,
  errorMessage = 'Operation timed out'
): Promise<T> {
  let timeoutId: NodeJS.Timeout;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(errorMessage)), ms);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timeoutId!);
  }
}

/**
 * Debounces an async function
 * @param fn - The async function to debounce
 * @param ms - Debounce delay in milliseconds
 * @returns Debounced function
 *
 * @example
 * ```ts
 * const debouncedSearch = debounce(async (query: string) => {
 *   return await api.search(query);
 * }, 300);
 *
 * debouncedSearch('test'); // Only executes after 300ms of no calls
 * ```
 */
export function debounce<T extends (...args: unknown[]) => Promise<unknown>>(
  fn: T,
  ms: number
): (...args: Parameters<T>) => Promise<ReturnType<T>> {
  let timeoutId: NodeJS.Timeout;

  return function (...args: Parameters<T>): Promise<ReturnType<T>> {
    return new Promise((resolve, reject) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(async () => {
        try {
          const result = await fn(...args);
          resolve(result as ReturnType<T>);
        } catch (error) {
          reject(error);
        }
      }, ms);
    });
  };
}

/**
 * Executes promises in batches with concurrency limit
 * @param items - Array of items to process
 * @param fn - Function to execute for each item
 * @param concurrency - Maximum concurrent executions
 * @returns Promise with all results
 *
 * @example
 * ```ts
 * const results = await batchProcess(
 *   ['id1', 'id2', 'id3', 'id4', 'id5'],
 *   async (id) => fetch(`/api/item/${id}`),
 *   2 // Process 2 at a time
 * );
 * ```
 */
export async function batchProcess<T, R>(
  items: T[],
  fn: (item: T) => Promise<R>,
  concurrency: number
): Promise<R[]> {
  const results: R[] = [];
  const executing: Promise<void>[] = [];

  for (const item of items) {
    const promise = fn(item).then((result) => {
      results.push(result);
    });

    executing.push(promise);

    if (executing.length >= concurrency) {
      await Promise.race(executing);
      executing.splice(
        executing.findIndex((p) => p === promise),
        1
      );
    }
  }

  await Promise.all(executing);
  return results;
}
