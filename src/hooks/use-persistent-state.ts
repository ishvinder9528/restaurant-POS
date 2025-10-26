'use client';

import { useState, useEffect, useCallback } from 'react';

function usePersistentState<T>(
  key: string,
  defaultValue: T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [isClient, setIsClient] = useState(false);
  const [state, setState] = useState<T>(defaultValue);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      try {
        const storedValue = window.localStorage.getItem(key);
        if (storedValue) {
          setState(JSON.parse(storedValue));
        }
      } catch (error) {
        console.error(`Error reading from localStorage for key "${key}":`, error);
      }
    }
  }, [key, isClient]);

  useEffect(() => {
    if (isClient) {
      try {
        if(state !== defaultValue) {
          window.localStorage.setItem(key, JSON.stringify(state));
        } else {
            // If state is the default value, we can remove it from local storage
            // to keep it clean.
            window.localStorage.removeItem(key);
        }
      } catch (error) {
        console.error(`Error writing to localStorage for key "${key}":`, error);
      }
    }
  }, [key, state, defaultValue, isClient]);

  return [state, setState];
}

export default usePersistentState;
