import { renderHook, waitFor } from '@testing-library/react';
import { useCharacter } from './useCharacter';
import { mockCharacter, secondCharacter } from '../test/fixtures';

describe('useCharacter hook', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sets the initial loading state', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockCharacter), {
        status: 200,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useCharacter(1));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.character).toBeNull();
    expect(result.current.error).toBeNull();

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
  });

  it('returns the requested character', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockCharacter), {
        status: 200,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useCharacter(1));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.character).toEqual(mockCharacter);
    expect(result.current.error).toBeNull();
  });

  it('sets the error message when request fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'test error' }), {
        status: 404,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useCharacter(1));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.character).toBeNull();
    expect(result.current.error).toBe('test error');
  });

  it('sets a fallback message for an unknown error', async () => {
    const fetchMock = vi.fn().mockRejectedValue('Unexpected failure');

    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useCharacter(1));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.character).toBeNull();
    expect(result.current.error).toBe('Unable to load character data!');
  });

  it('makes a new API request when the character ID changes', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify(mockCharacter), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(secondCharacter), {
          status: 200,
        }),
      );

    vi.stubGlobal('fetch', fetchMock);

    const { result, rerender } = renderHook((id) => useCharacter(id), {
      initialProps: 1,
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.character).toEqual(mockCharacter);

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'https://rickandmortyapi.com/api/character/1',
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );

    rerender(2);

    expect(result.current.character).toBeNull();
    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'https://rickandmortyapi.com/api/character/2',
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.current.character).toEqual(secondCharacter);
    expect(result.current.error).toBeNull();
  });

  it.each([0, -1, 1.5, NaN, Infinity])('does not fetch a character with invalid ID: %s', (id) => {
    const fetchMock = vi.fn();

    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useCharacter(id));

    expect(result.current.character).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe('Invalid character ID.');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
