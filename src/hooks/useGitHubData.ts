import {useCallback, useEffect, useState} from 'react';
import type {GitHubPayload} from '../types/portfolio';

const CLIENT_CACHE_KEY = 'pg_github_cache_v1';
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

interface StoredClientCache {
  savedAt: number;
  payload: GitHubPayload;
}

export function useGitHubData() {
  const [data, setData] = useState<GitHubPayload | null>(() => {
    try {
      const raw = localStorage.getItem(CLIENT_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as StoredClientCache;
      if (parsed?.payload && Date.now() - parsed.savedAt < TWENTY_FOUR_HOURS_MS) {
        return parsed.payload;
      }
    } catch {
      // Ignore invalid local cache
    }
    return null;
  });
  const [loading, setLoading] = useState<boolean>(!data);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGitHub = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else if (!data) {
      setLoading(true);
    }
    setError(null);

    try {
      const res = await fetch(forceRefresh ? '/api/github?refresh=1' : '/api/github');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const payload = (await res.json()) as GitHubPayload;
      setData(payload);

      if (payload.available) {
        try {
          const toStore: StoredClientCache = {
            savedAt: Date.now(),
            payload,
          };
          localStorage.setItem(CLIENT_CACHE_KEY, JSON.stringify(toStore));
        } catch {
          // Ignore storage quota errors
        }
      } else if (payload.error) {
        setError(payload.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load GitHub activity');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [data]);

  useEffect(() => {
    fetchGitHub(false);
    const interval = window.setInterval(() => {
      fetchGitHub(false);
    }, TWENTY_FOUR_HOURS_MS);
    return () => window.clearInterval(interval);
  }, []);

  return {
    data,
    loading,
    refreshing,
    error,
    refresh: () => fetchGitHub(true),
  };
}
