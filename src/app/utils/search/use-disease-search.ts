import React, { useState, useEffect, useMemo, useRef } from 'react';
import { DiseaseSearchIndex } from './search-index';
import { SearchResult, SearchOptions } from './types';
import { normalizeText } from './normalizer';

/**
 * Custom React Hook for live, debounced intelligent disease search
 */
export function useDiseaseSearch(
  diseases: any[],
  initialQuery = '',
  options: SearchOptions = {},
  debounceMs = 150
) {
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [isSearching, setIsSearching] = useState(false);

  // Build / update search index when diseases change
  const searchIndex = useMemo(() => {
    return new DiseaseSearchIndex(diseases);
  }, [diseases]);

  // Debounce the query string
  useEffect(() => {
    if (query === debouncedQuery) return;

    setIsSearching(true);
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
      setIsSearching(false);
    }, debounceMs);

    return () => {
      clearTimeout(handler);
    };
  }, [query, debounceMs, debouncedQuery]);

  // Execute intelligent search
  const results = useMemo(() => {
    return searchIndex.search(debouncedQuery, options);
  }, [searchIndex, debouncedQuery, options.category, options.status, options.limit]);

  return {
    query,
    setQuery,
    debouncedQuery,
    results,
    isSearching,
    totalCount: results.length,
    searchIndex,
  };
}

/**
 * Helper to highlight matching text query in rendered React output
 */
export function renderHighlightedText(text: string, query: string): React.ReactNode {
  if (!text) return '';
  const cleanQ = (query || '').trim();
  if (!cleanQ) return text;

  const normQ = normalizeText(cleanQ);
  if (!normQ) return text;

  // Split into tokens if multi-word
  const terms = normQ.split(/\s+/).filter((t) => t.length >= 2);
  if (terms.length === 0) return text;

  // Create escaped regex for matching
  const escapedTerms = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escapedTerms.join('|')})`, 'gi');

  const parts = text.split(regex);
  if (parts.length === 1) return text;

  return React.createElement(
    React.Fragment,
    null,
    ...parts.map((part, i) => {
      const isMatch = terms.some((t) => t.toLowerCase() === part.toLowerCase());
      if (isMatch) {
        return React.createElement(
          'mark',
          {
            key: i,
            className:
              'bg-[#BCE0F5]/50 text-[#112250] font-semibold px-0.5 rounded-xs inline-block decoration-none',
          },
          part
        );
      }
      return part;
    })
  );
}
