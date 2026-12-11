import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readLocalStorage } from './storage.utils';

const STORAGE_KEY = 'test-key';
const FALLBACK = 'default value';

const isString = (value: unknown): value is string => {
  return typeof value === 'string';
};

describe('readLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('returns valid stored data', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify('stored value'));

    expect(readLocalStorage(STORAGE_KEY, FALLBACK, isString)).toBe('stored value');
  });

  it('returns the fallback when the key does not exist', () => {
    expect(readLocalStorage(STORAGE_KEY, FALLBACK, isString)).toBe(FALLBACK);
  });

  it('returns the fallback when stored JSON is invalid', () => {
    localStorage.setItem(STORAGE_KEY, 'invalid json');

    expect(readLocalStorage(STORAGE_KEY, FALLBACK, isString)).toBe(FALLBACK);
  });

  it('returns the fallback when validation fails', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(123));

    expect(readLocalStorage(STORAGE_KEY, FALLBACK, isString)).toBe(FALLBACK);
  });

  it('returns the fallback when localStorage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    expect(readLocalStorage(STORAGE_KEY, FALLBACK, isString)).toBe(FALLBACK);
  });

  it('supports different data types', () => {
    const isNumber = (value: unknown): value is number => {
      return typeof value === 'number';
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(42));

    expect(readLocalStorage(STORAGE_KEY, 0, isNumber)).toBe(42);
  });
});
