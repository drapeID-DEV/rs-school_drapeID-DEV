import type { CharactersResponse } from '../shared/types/api.type';
import type { Character } from '../shared/types/character.type';

const BASE_URL = 'https://rickandmortyapi.com/api/character';

interface ApiErrorResponse {
  error: string;
}

function isApiErrorResponse(body: unknown): body is ApiErrorResponse {
  return (
    typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
  );
}

async function fetchData<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);

    const message = isApiErrorResponse(body) ? body.error : `HTTP error: ${response.status}`;

    throw new Error(message);
  }

  const data: unknown = await response.json();

  return data as T;
}

export const fetchCharacters = (
  page: number,
  search?: string,
  signal?: AbortSignal,
): Promise<CharactersResponse> => {
  const params = new URLSearchParams();

  params.set('page', String(page));

  if (search?.trim()) {
    params.set('name', search.trim());
  }

  const url = `${BASE_URL}?${params.toString()}`;

  return fetchData<CharactersResponse>(url, signal);
};

export const fetchCharacter = (id: number, signal?: AbortSignal): Promise<Character> => {
  const url = `${BASE_URL}/${id}`;

  return fetchData<Character>(url, signal);
};
