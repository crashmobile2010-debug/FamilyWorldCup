import { useState, useEffect, useCallback, useRef } from 'react';
import type { GameState } from '../types';
import { fetchLiveState, publishState as pushToCloud } from '../lib/supabase';
import { guessTz } from '../scoring';

const LOCAL_KEY = 'familyWC2026';
const POLL_MS = 120_000; // 2 minutes

const DEFAULT_STATE: GameState = {
  members: [], results: {}, ko: {}, drawn: false, drawRound: 0, tz: guessTz(),
};

function loadLocal(): GameState {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    if (!parsed.tz) parsed.tz = guessTz();
    // Backfill drawRound for saves that pre-date the 3-round draw system
    if (parsed.drawRound == null) {
      if (parsed.drawn) parsed.drawRound = 3;
      else if (parsed.members?.some((m: { teams?: string[] }) => (m.teams?.length ?? 0) > 0)) parsed.drawRound = 1;
      else parsed.drawRound = 0;
    }
    return parsed;
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveLocal(s: GameState) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(s)); } catch { /* quota */ }
}

function isMeaningfulState(state: unknown): boolean {
  if (!state || typeof state !== 'object') return false;
  const s = state as Partial<GameState>;
  return (Array.isArray(s.members) && s.members.length > 0) || s.drawn === true;
}

export function useGameState() {
  const [state, setState] = useState<GameState>(loadLocal);
  const [livePublishedAt, setLivePublishedAt] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Persist to localStorage whenever state changes
  useEffect(() => { saveLocal(state); }, [state]);

  // Load live state from cloud — never blocks rendering, only applies if meaningful
  const loadLive = useCallback(async () => {
    try {
      const data = await fetchLiveState();
      if (data?.state && isMeaningfulState(data.state)) {
        const cloudState: GameState = { ...DEFAULT_STATE, ...data.state };
        if (!cloudState.tz) cloudState.tz = guessTz();
        setState(cloudState);
        saveLocal(cloudState);
        setLivePublishedAt(data.published_at);
      }
    } catch {
      // silent — local state already showing
    }
  }, []);

  useEffect(() => {
    loadLive();
    pollRef.current = setInterval(loadLive, POLL_MS);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [loadLive]);

  const update = useCallback((fn: (prev: GameState) => GameState) => {
    setState(prev => {
      const next = fn(prev);
      saveLocal(next);
      return next;
    });
  }, []);

  const publish = useCallback(async () => {
    setPublishing(true);
    setPublishError(null);
    try {
      await pushToCloud(state);
      setLivePublishedAt(new Date().toISOString());
    } catch (e) {
      setPublishError(e instanceof Error ? e.message : 'Publish failed');
    } finally {
      setPublishing(false);
    }
  }, [state]);

  const importCode = useCallback((code: string): boolean => {
    try {
      const d = JSON.parse(decodeURIComponent(atob(code.trim())));
      if (!d.members) return false;
      const imported: GameState = {
        members: d.members, results: d.results || {},
        ko: d.ko || {}, drawn: !!d.drawn,
        drawRound: d.drawRound ?? (d.drawn ? 3 : 0),
        tz: d.tz || guessTz(),
      };
      setState(imported);
      saveLocal(imported);
      return true;
    } catch {
      return false;
    }
  }, []);

  const exportCode = useCallback((): string => {
    return btoa(encodeURIComponent(JSON.stringify({
      members: state.members, results: state.results,
      ko: state.ko, drawn: state.drawn,
    })));
  }, [state]);

  return {
    state, update, publish, publishing, publishError,
    livePublishedAt, importCode, exportCode,
  };
}
