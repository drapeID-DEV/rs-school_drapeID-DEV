import { useEffect, useState } from 'react';
import { fetchCharacters } from '../services/characters.service';
import type { CharactersResponse } from '../shared/types/api.type';

interface UseCharactersParams {
  page: number;
  search?: string;
}

export const useCharacters = ({ page, search }: UseCharactersParams) => {
  const [data, setData] = useState<CharactersResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const loadCharacters = async () => {
      setIsLoading(true);
      setError(null);
      setData(null);

      try {
        const result = await fetchCharacters(page, search, signal);
        if (!signal.aborted) {
          setData(result);
        }
      } catch (e: unknown) {
        if (signal.aborted) return;

        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError('Unable to load characters!');
        }
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void loadCharacters();

    return () => {
      controller.abort();
    };
  }, [page, search]);

  return {
    characters: data?.results ?? [],
    pagination: data?.info ?? null,
    isLoading,
    error,
  };
};
