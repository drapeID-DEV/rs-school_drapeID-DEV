import { renderHook, waitFor } from '@testing-library/react';
import { useCharacters } from './useCharacters';
import { mockData } from '../test/fixtures';

describe('useCharacters hook', () => {
  it('initial loading', async () => {
    const { result } = renderHook(() => useCharacters({ page: 1, search: '' }));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.characters).toEqual([]);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
  });

  it('returns characters and pagination metadata', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockData), {
        status: 200,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useCharacters({ page: 1, search: '' }));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.characters).toEqual([]);
    expect(result.current.pagination).toBeNull();

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.characters).toEqual(mockData.results);
    expect(result.current.pagination).toEqual(mockData.info);
    expect(result.current.error).toBeNull();
  });

  it('sets the error message when request fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'test error' }), {
        status: 404,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useCharacters({ page: 1, search: '' }));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.characters).toEqual([]);
    expect(result.current.pagination).toBeNull();

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBe('test error');
  });

  it('sets a fallback message for an unknown error', async () => {
    const fetchMock = vi.fn().mockRejectedValue('Unexpected failure');

    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useCharacters({ page: 1, search: '' }));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBe('Unable to load characters!');
  });

  it('makes a new API request when page changes', async () => {
    const fetchMock = vi.fn().mockImplementation(
      async () =>
        new Response(JSON.stringify(mockData), {
          status: 200,
        }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const { result, rerender } = renderHook(({ page, search }) => useCharacters({ page, search }), {
      initialProps: { page: 1, search: '' },
    });

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'https://rickandmortyapi.com/api/character?page=1',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    rerender({ page: 2, search: '' });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'https://rickandmortyapi.com/api/character?page=2',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
    expect(result.current.error).toBeNull();
    expect(result.current.characters).toEqual(mockData.results);
  });

  it('makes a new API request when search changes', async () => {
    const fetchMock = vi.fn().mockImplementation(
      async () =>
        new Response(JSON.stringify(mockData), {
          status: 200,
        }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const { result, rerender } = renderHook(({ page, search }) => useCharacters({ page, search }), {
      initialProps: { page: 1, search: '' },
    });

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'https://rickandmortyapi.com/api/character?page=1',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    rerender({ page: 1, search: 'rick' });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'https://rickandmortyapi.com/api/character?page=1&name=rick',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
    expect(result.current.error).toBeNull();
    expect(result.current.characters).toEqual(mockData.results);
  });
});
