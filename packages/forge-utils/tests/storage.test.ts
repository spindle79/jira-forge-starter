import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  getFromStorage,
  setInStorage,
  deleteFromStorage,
  getOrSetStorage,
  listKeys,
  clearStorage,
} from '../src/storage';

// Mock @forge/api
vi.mock('@forge/api', () => ({
  storage: {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
    query: vi.fn(() => ({
      where: vi.fn().mockReturnThis(),
      getMany: vi.fn(),
    })),
  },
}));

const { storage } = await import('@forge/api');

describe('storage utilities', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getFromStorage', () => {
    it('should return success result with data', async () => {
      const mockData = { theme: 'dark' };
      vi.mocked(storage.get).mockResolvedValue(mockData);

      const result = await getFromStorage<typeof mockData>('settings');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(mockData);
      }
      expect(storage.get).toHaveBeenCalledWith('settings');
    });

    it('should return success result with null for non-existent key', async () => {
      vi.mocked(storage.get).mockResolvedValue(null);

      const result = await getFromStorage('nonexistent');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBeNull();
      }
    });

    it('should return error result on failure', async () => {
      vi.mocked(storage.get).mockRejectedValue(new Error('Storage error'));

      const result = await getFromStorage('settings');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toBe('Storage error');
      }
    });
  });

  describe('setInStorage', () => {
    it('should return success result on successful set', async () => {
      vi.mocked(storage.set).mockResolvedValue(undefined);

      const result = await setInStorage('settings', { theme: 'dark' });

      expect(result.success).toBe(true);
      expect(storage.set).toHaveBeenCalledWith('settings', { theme: 'dark' });
    });

    it('should return error result on failure', async () => {
      vi.mocked(storage.set).mockRejectedValue(new Error('Storage error'));

      const result = await setInStorage('settings', { theme: 'dark' });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toBe('Storage error');
      }
    });
  });

  describe('deleteFromStorage', () => {
    it('should return success result on successful delete', async () => {
      vi.mocked(storage.delete).mockResolvedValue(undefined);

      const result = await deleteFromStorage('settings');

      expect(result.success).toBe(true);
      expect(storage.delete).toHaveBeenCalledWith('settings');
    });

    it('should return error result on failure', async () => {
      vi.mocked(storage.delete).mockRejectedValue(new Error('Storage error'));

      const result = await deleteFromStorage('settings');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toBe('Storage error');
      }
    });
  });

  describe('getOrSetStorage', () => {
    it('should return existing value if it exists', async () => {
      vi.mocked(storage.get).mockResolvedValue(5);

      const result = await getOrSetStorage('counter', 0);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe(5);
      }
      expect(storage.set).not.toHaveBeenCalled();
    });

    it('should set and return default value if key does not exist', async () => {
      vi.mocked(storage.get).mockResolvedValue(null);
      vi.mocked(storage.set).mockResolvedValue(undefined);

      const result = await getOrSetStorage('counter', 0);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe(0);
      }
      expect(storage.set).toHaveBeenCalledWith('counter', 0);
    });

    it('should return error if get fails', async () => {
      vi.mocked(storage.get).mockRejectedValue(new Error('Get error'));

      const result = await getOrSetStorage('counter', 0);

      expect(result.success).toBe(false);
    });

    it('should return error if set fails', async () => {
      vi.mocked(storage.get).mockResolvedValue(null);
      vi.mocked(storage.set).mockRejectedValue(new Error('Set error'));

      const result = await getOrSetStorage('counter', 0);

      expect(result.success).toBe(false);
    });
  });

  describe('listKeys', () => {
    it('should list all keys with prefix', async () => {
      const mockQuery = {
        where: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValue({
          results: [{ key: 'user:1' }, { key: 'user:2' }],
        }),
      };
      vi.mocked(storage.query).mockReturnValue(mockQuery as never);

      const result = await listKeys('user:');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(['user:1', 'user:2']);
      }
      expect(mockQuery.where).toHaveBeenCalledWith('key', 'startsWith:user:');
    });

    it('should list all keys without prefix', async () => {
      const mockQuery = {
        where: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValue({
          results: [{ key: 'key1' }, { key: 'key2' }],
        }),
      };
      vi.mocked(storage.query).mockReturnValue(mockQuery as never);

      const result = await listKeys();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(['key1', 'key2']);
      }
      expect(mockQuery.where).toHaveBeenCalledWith('key', 'exists');
    });

    it('should return error on failure', async () => {
      const mockQuery = {
        where: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockRejectedValue(new Error('Query error')),
      };
      vi.mocked(storage.query).mockReturnValue(mockQuery as never);

      const result = await listKeys('user:');

      expect(result.success).toBe(false);
    });
  });

  describe('clearStorage', () => {
    it('should clear all keys with prefix', async () => {
      const mockQuery = {
        where: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValue({
          results: [{ key: 'cache:1' }, { key: 'cache:2' }],
        }),
      };
      vi.mocked(storage.query).mockReturnValue(mockQuery as never);
      vi.mocked(storage.delete).mockResolvedValue(undefined);

      const result = await clearStorage('cache:');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe(2);
      }
      expect(storage.delete).toHaveBeenCalledTimes(2);
    });

    it('should return error if listKeys fails', async () => {
      const mockQuery = {
        where: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockRejectedValue(new Error('Query error')),
      };
      vi.mocked(storage.query).mockReturnValue(mockQuery as never);

      const result = await clearStorage('cache:');

      expect(result.success).toBe(false);
    });

    it('should count successful deletes even if some fail', async () => {
      const mockQuery = {
        where: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValue({
          results: [{ key: 'cache:1' }, { key: 'cache:2' }],
        }),
      };
      vi.mocked(storage.query).mockReturnValue(mockQuery as never);
      vi.mocked(storage.delete)
        .mockResolvedValueOnce(undefined)
        .mockRejectedValueOnce(new Error('Delete error'));

      const result = await clearStorage('cache:');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe(1); // Only one successful delete
      }
    });
  });
});
