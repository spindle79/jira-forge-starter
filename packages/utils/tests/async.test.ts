import { describe, expect, it, vi } from 'vitest';
import { delay, retry, timeout, debounce, batchProcess } from '../src/async';

describe('async utilities', () => {
  describe('delay', () => {
    it('should delay execution', async () => {
      const start = Date.now();
      await delay(100);
      const elapsed = Date.now() - start;
      expect(elapsed).toBeGreaterThanOrEqual(90); // Allow some margin
    });

    it('should resolve with undefined', async () => {
      const result = await delay(10);
      expect(result).toBeUndefined();
    });
  });

  describe('retry', () => {
    it('should return result on first success', async () => {
      const fn = vi.fn().mockResolvedValue('success');
      const result = await retry(fn);
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should retry on failure and eventually succeed', async () => {
      const fn = vi
        .fn()
        .mockRejectedValueOnce(new Error('fail1'))
        .mockRejectedValueOnce(new Error('fail2'))
        .mockResolvedValue('success');

      const result = await retry(fn, { maxAttempts: 3, baseDelay: 10 });
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('should throw error after max attempts', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('fail'));

      await expect(retry(fn, { maxAttempts: 2, baseDelay: 10 })).rejects.toThrow('fail');
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should use exponential backoff', async () => {
      const fn = vi
        .fn()
        .mockRejectedValueOnce(new Error('fail'))
        .mockResolvedValue('success');

      const start = Date.now();
      await retry(fn, { maxAttempts: 2, baseDelay: 50 });
      const elapsed = Date.now() - start;

      // Should have delayed at least baseDelay (50ms)
      expect(elapsed).toBeGreaterThanOrEqual(40);
    });

    it('should respect maxDelay', async () => {
      const fn = vi
        .fn()
        .mockRejectedValueOnce(new Error('fail'))
        .mockResolvedValue('success');

      await retry(fn, { maxAttempts: 2, baseDelay: 1000, maxDelay: 50 });
      // Should complete quickly due to maxDelay
      expect(fn).toHaveBeenCalledTimes(2);
    });
  });

  describe('timeout', () => {
    it('should resolve if promise completes before timeout', async () => {
      const promise = delay(10).then(() => 'success');
      const result = await timeout(promise, 100);
      expect(result).toBe('success');
    });

    it('should reject if promise exceeds timeout', async () => {
      const promise = delay(200).then(() => 'success');
      await expect(timeout(promise, 50, 'Too slow')).rejects.toThrow('Too slow');
    });

    it('should use default error message', async () => {
      const promise = delay(200);
      await expect(timeout(promise, 50)).rejects.toThrow('Operation timed out');
    });

    it('should clear timeout on success', async () => {
      const promise = Promise.resolve('success');
      const result = await timeout(promise, 1000);
      expect(result).toBe('success');
      // Wait a bit to ensure timeout doesn't fire
      await delay(50);
    });
  });

  describe('debounce', () => {
    it('should debounce function calls', async () => {
      const fn = vi.fn().mockResolvedValue('result');
      const debounced = debounce(fn, 50);

      debounced('arg1');
      debounced('arg2');
      debounced('arg3');

      // Should not have been called yet
      expect(fn).not.toHaveBeenCalled();

      await delay(100);

      // Should have been called once with last arguments
      expect(fn).toHaveBeenCalledTimes(1);
      expect(fn).toHaveBeenCalledWith('arg3');
    });

    it('should return result from debounced function', async () => {
      const fn = vi.fn().mockResolvedValue('result');
      const debounced = debounce(fn, 20);

      const promise = debounced('arg');
      await delay(50);

      const result = await promise;
      expect(result).toBe('result');
    });

    it('should handle errors in debounced function', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('fail'));
      const debounced = debounce(fn, 20);

      const promise = debounced('arg');
      await delay(50);

      await expect(promise).rejects.toThrow('fail');
    });
  });

  describe('batchProcess', () => {
    it('should process items with concurrency limit', async () => {
      const fn = vi.fn().mockImplementation(async (item: number) => {
        await delay(50);
        return item * 2;
      });

      const items = [1, 2, 3, 4, 5];
      const results = await batchProcess(items, fn, 2);

      expect(results).toEqual([2, 4, 6, 8, 10]);
      expect(fn).toHaveBeenCalledTimes(5);
    });

    it('should handle empty array', async () => {
      const fn = vi.fn();
      const results = await batchProcess([], fn, 2);

      expect(results).toEqual([]);
      expect(fn).not.toHaveBeenCalled();
    });

    it('should process single item', async () => {
      const fn = vi.fn().mockResolvedValue('result');
      const results = await batchProcess(['item'], fn, 1);

      expect(results).toEqual(['result']);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should respect concurrency limit', async () => {
      let concurrent = 0;
      let maxConcurrent = 0;

      const fn = async (item: number) => {
        concurrent++;
        maxConcurrent = Math.max(maxConcurrent, concurrent);
        await delay(20);
        concurrent--;
        return item;
      };

      await batchProcess([1, 2, 3, 4, 5], fn, 2);

      expect(maxConcurrent).toBeLessThanOrEqual(2);
    });
  });
});
