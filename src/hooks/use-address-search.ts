'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { searchAddresses, AddressSuggestion } from '@/lib/geocoding';

interface UseAddressSearchOptions {
  debounceMs?: number;
  minQueryLength?: number;
  countryCode?: string;
}

export function useAddressSearch(options: UseAddressSearchOptions = {}) {
  const {
    debounceMs = 300,
    minQueryLength = 3,
    countryCode = 'nl'
  } = options;

  const [query, setQuery] = useState<string>('');
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const searchForAddresses = useCallback(async (searchQuery: string) => {
    if (!searchQuery || searchQuery.length < minQueryLength) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    setIsLoading(true);
    setError(null);

    try {
      const results = await searchAddresses(searchQuery, countryCode);
      
      // Only update if this request wasn't aborted
      if (abortControllerRef.current && !abortControllerRef.current.signal.aborted) {
        setSuggestions(results);
      }
    } catch (err) {
      if (abortControllerRef.current && !abortControllerRef.current.signal.aborted) {
        setError('Failed to search addresses');
        setSuggestions([]);
      }
    } finally {
      if (abortControllerRef.current && !abortControllerRef.current.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [minQueryLength, countryCode]);

  useEffect(() => {
    // Clear previous timeout
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Set new timeout
    debounceRef.current = setTimeout(() => {
      searchForAddresses(query);
    }, debounceMs);

    // Cleanup function
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, searchForAddresses, debounceMs]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
    setError(null);
  }, []);

  return {
    query,
    setQuery,
    suggestions,
    isLoading,
    error,
    clearSuggestions
  };
}
