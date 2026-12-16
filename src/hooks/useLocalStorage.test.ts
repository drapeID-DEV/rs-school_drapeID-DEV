import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'test-key';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('persists the initial value', () => {
    renderHook(() => useLocalStorage(STORAGE_KEY, ['Berlin']));

    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(['Berlin']));
  });

  it('updates storage when the value changes', () => {
    const { rerender } = renderHook(({ value }) => useLocalStorage(STORAGE_KEY, value), {
      initialProps: {
        value: ['Berlin'],
      },
    });

    rerender({
      value: ['Berlin', 'London'],
    });

    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(['Berlin', 'London']));
  });

  it('persists an empty array when all items are removed', () => {
    const { rerender } = renderHook(({ value }) => useLocalStorage(STORAGE_KEY, value), {
      initialProps: {
        value: ['Berlin', 'London'],
      },
    });

    rerender({ value: [] });

    expect(localStorage.getItem(STORAGE_KEY)).toBe('[]');
  });

  it('persists the value under a new key when the key changes', () => {
    const { rerender } = renderHook(({ storageKey }) => useLocalStorage(storageKey, 'Berlin'), {
      initialProps: {
        storageKey: 'first-key',
      },
    });

    rerender({ storageKey: 'second-key' });

    expect(localStorage.getItem('second-key')).toBe(JSON.stringify('Berlin'));
  });

  it('does not write again when dependencies remain unchanged', () => {
    const value = ['Berlin'];
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

    const { rerender } = renderHook(() => useLocalStorage(STORAGE_KEY, value));

    setItemSpy.mockClear();

    rerender();

    expect(setItemSpy).not.toHaveBeenCalled();
  });

  it('handles storage write failures without crashing', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage quota exceeded');
    });

    expect(() => {
      renderHook(() => useLocalStorage(STORAGE_KEY, ['Berlin']));
    }).not.toThrow();

    expect(setItemSpy).toHaveBeenCalledWith(STORAGE_KEY, JSON.stringify(['Berlin']));
  });
});
