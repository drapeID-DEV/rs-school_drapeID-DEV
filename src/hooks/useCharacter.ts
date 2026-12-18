import { useEffect, useState } from 'react';
import { fetchCharacter } from '../services/characters.service';
import type { Character } from '../shared/types/character.type';

export const useCharacter = (id: number) => {
  const [data, setData] = useState<Character | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validId = Number.isSafeInteger(id) && id > 0;

  useEffect(() => {
    if (!validId) return;

    const controller = new AbortController();
    const { signal } = controller;

    const loadCharacter = async () => {
      setIsLoading(true);
      setError(null);
      setData(null);

      try {
        const result = await fetchCharacter(id, signal);
        if (!signal.aborted) {
          setData(result);
        }
      } catch (e: unknown) {
        if (signal.aborted) return;

        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError('Unable to load character data!');
        }
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void loadCharacter();

    return () => {
      controller.abort();
    };
  }, [id]);

  return {
    character: data ?? null,
    isLoading,
    error: validId ? error : 'Invalid character ID.',
  };
};
