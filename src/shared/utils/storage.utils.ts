export function readLocalStorage<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): T {
  try {
    const storedValue = localStorage.getItem(key);

    if (storedValue === null) {
      return fallback;
    }

    const parsedValue: unknown = JSON.parse(storedValue);

    return isValid(parsedValue) ? parsedValue : fallback;
  } catch {
    return fallback;
  }
}
