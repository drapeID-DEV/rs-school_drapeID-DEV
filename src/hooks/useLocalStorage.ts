import { useEffect } from 'react';

export function useLocalStorage<T>(key: string, value: T) {
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      console.log('Unable to persist data to localStorage.');
    }
  }, [key, value]);
}
