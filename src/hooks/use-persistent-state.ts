'use client';

import { useState, useEffect, useCallback } from 'react';

function usePersistentState<T>(
  key: string,
  defaultValue: T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(defaultValue);

  useEffect(() => {
    try {
      const storedValue = window.localStorage.getItem(key);
      if (storedValue) {
        setState(JSON.parse(storedValue));
      }
    } catch (error) {
      console.error(`Error reading from localStorage for key "${key}":`, error);
    }
  }, [key]);

  useEffect(() => {
    try {
      if(state !== defaultValue) {
        window.localStorage.setItem(key, JSON.stringify(state));
      }
    } catch (error) {
      console.error(`Error writing to localStorage for key "${key}":`, error);
    }
  }, [key, state, defaultValue]);

  return [state, setState];
}

export default usePersistentState;
