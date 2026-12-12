import {useCallback, useEffect, useRef, useState} from 'react';
import type {GitHubPayload} from '../types/portfolio';

const CLIENT_CACHE_KEY = 'pg_github_cache_v2';
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

interface StoredClientCache {
  savedAt: number;
  payload: GitHubPayload;
}

function readValidClientCache(): GitHubPayload | null {
  try {
    const raw = localStorage.getItem(CLIENT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredClientCache;
    const payload = parsed?.payload;
    if (!payload?.available) return null;
    const refreshAtMs = Date.parse(payload.nextRefreshAt);
    if (!Number.isNaN(refreshAtMs) && Date.now() < refreshAtMs) {
      return payload;
    }
    if (Date.now() - parsed.savedAt < TWENTY_FOUR_HOURS_MS) {
      return payload;
    }
  } catch {
    // Ignore invalid local cache
  }
  return null;
}

export function useGitHubData() {
  const [data, setData] = useState<GitHubPayload | null>(() => readValidClientCache());
  const [loading, setLoading] = useState<boolean>(!data);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const dataRef = useRef<GitHubPayload | null>(data);
  dataRef.current = data;

  const fetchGitHub = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else if (!dataRef.current) {
      setLoading(true);
    }
    setError(null);

    try {
      const url = forceRefresh ? '/api/github?refresh=1' : '/api/github';
      const res = await fetch(url, {
        cache: forceRefresh ? 'no-store' : 'default',
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const payload = (await res.json()) as GitHubPayload;

      if (payload.available) {
        setData(payload);
        try {
          const toStore: StoredClientCache = {
            savedAt: Date.now(),
            payload,
          };
          localStorage.setItem(CLIENT_CACHE_KEY, JSON.stringify(toStore));
        } catch {
          // Ignore storage quota errors
        }
      } else {
        // Keep previously cached valid snapshot if live API temporarily fails
        if (dataRef.current?.available) {
          setData({...dataRef.current, stale: true});
        } else {
          setData(payload);
        }
        setError(payload.error || 'GitHub data is temporarily unavailable.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load GitHub activity');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchGitHub(false);
  }, [fetchGitHub]);

  // Schedule automatic 24-hour refresh based on server's nextRefreshAt and tab visibility
  useEffect(() => {
    const getDelayMs = () => {
      const nextRefreshAt = data?.nextRefreshAt ? Date.parse(data.nextRefreshAt) : NaN;
      if (!Number.isNaN(nextRefreshAt)) {
        return Math.min(TWENTY_FOUR_HOURS_MS, Math.max(15_000, nextRefreshAt - Date.now()));
      }
      return TWENTY_FOUR_HOURS_MS;
    };

    const timer = window.setTimeout(() => {
      fetchGitHub(false);
    }, getDelayMs());

    const handleVisibility = () => {
      if (document.hidden) return;
      const nextRefreshAt = dataRef.current?.nextRefreshAt
        ? Date.parse(dataRef.current.nextRefreshAt)
        : NaN;
      if (!Number.isNaN(nextRefreshAt) && Date.now() >= nextRefreshAt) {
        fetchGitHub(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [data?.nextRefreshAt, fetchGitHub]);

  return {
    data,
    loading,
    refreshing,
    error,
    refresh: () => fetchGitHub(true),
  };
}
