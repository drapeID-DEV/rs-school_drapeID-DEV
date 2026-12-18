import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacter, fetchCharacters } from './characters.service';
import { mockData } from '../test/fixtures';

describe('Characters service', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches characters from the requested page', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockData), {
        status: 200,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchCharacters(1);

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character?page=1', {
      signal: undefined,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockData);
  });

  it('fetches characters with name param', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockData), {
        status: 200,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchCharacters(1, 'morty');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=1&name=morty',
      { signal: undefined },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockData);
  });

  it('search containing spaces correctly encodes', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockData), {
        status: 200,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchCharacters(1, 'rick sanchez');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=1&name=rick+sanchez',
      { signal: undefined },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockData);
  });

  it('empty or whitespace-only search calls wothout name', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockData), {
        status: 200,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchCharacters(1, '');

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character?page=1', {
      signal: undefined,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockData);
  });

  it('returns characters and pagination metadata', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockData), {
        status: 200,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchCharacters(1);

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character?page=1', {
      signal: undefined,
    });

    expect(result).toEqual(mockData);
  });

  it('throws the API error message', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'test error' }), {
        status: 404,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchCharacters(1)).rejects.toThrow('test error');
  });

  it('throws the fallback HTTP error', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'test error' }), {
        status: 404,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchCharacters(1)).rejects.toThrow('HTTP error: 404');
  });

  it('rejects when a network failure occurs', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchCharacters(1)).rejects.toThrow('Failed to fetch');
  });

  it('passes the abort signal to fetch', async () => {
    const controller = new AbortController();

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockData), {
        status: 200,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    await fetchCharacters(1, undefined, controller.signal);

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character?page=1', {
      signal: controller.signal,
    });
  });

  it('fetches character by id with correct url', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockData), {
        status: 200,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchCharacter(1);

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/1', {
      signal: undefined,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockData);
  });

  it('fetches a character by ID and returns its data', async () => {
    const mockCharacter = mockData.results[0];

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockCharacter), {
        status: 200,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchCharacter(1);

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/1', {
      signal: undefined,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockCharacter);
  });

  it('throws an error when the character is not found', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'Character not found' }), {
        status: 404,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchCharacter(99999)).rejects.toThrow('Character not found');
  });
});
