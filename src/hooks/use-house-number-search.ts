'use client';

import { useState, useEffect, useRef } from 'react';

interface HouseNumberSearchParams {
  street: string;
  city: string;
  postalCode?: string;
}

interface UseHouseNumberSearchProps {
  onSearch: (params: HouseNumberSearchParams) => Promise<string[]>;
  debounceMs?: number;
}

export function useHouseNumberSearch({
  onSearch,
  debounceMs = 300,
}: UseHouseNumberSearchProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const searchHouseNumbers = async (params: HouseNumberSearchParams) => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Clear previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Reset state
    setError(null);
    setSuggestions([]);

    if (!params.street.trim() || !params.city.trim()) {
      return;
    }

    setIsLoading(true);

    timeoutRef.current = setTimeout(async () => {
      try {
        abortControllerRef.current = new AbortController();
        const results = await onSearch(params);
        
        if (!abortControllerRef.current.signal.aborted) {
          setSuggestions(results);
        }
      } catch (err) {
        if (!abortControllerRef.current?.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Failed to fetch house numbers');
          setSuggestions([]);
        }
      } finally {
        if (!abortControllerRef.current?.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, debounceMs);
  };

  const clearSuggestions = () => {
    setSuggestions([]);
    setError(null);
    setIsLoading(false);
    
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    suggestions,
    isLoading,
    error,
    searchHouseNumbers,
    clearSuggestions,
  };
}
