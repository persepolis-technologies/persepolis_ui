"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  fetchHistories,
  fetchPool,
  minerKey,
  type FoundBlock,
  type HashratePoint,
  type Miner,
  type PoolSnapshot,
} from "@/lib/canister";

const POLL_MS = 3_000;
const HISTORY_MS = 60_000;
const HISTORY_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

type PoolStore = {
  pool: PoolSnapshot | null;
  miners: Miner[];
  blocks: FoundBlock[];
  error: string | null;
  ready: boolean;
  histories: Map<string, HashratePoint[]>;
};

const PoolContext = createContext<PoolStore | null>(null);

export function PoolProvider({ children }: { children: React.ReactNode }) {
  const [pool, setPool] = useState<PoolSnapshot | null>(null);
  const [miners, setMiners] = useState<Miner[]>([]);
  const [blocks, setBlocks] = useState<FoundBlock[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [histories, setHistories] = useState<Map<string, HashratePoint[]>>(new Map());
  const minersRef = useRef(miners);
  minersRef.current = miners;

  useEffect(() => {
    let ignore = false;
    let pending = false;

    async function load() {
      if (pending) return;
      pending = true;
      try {
        const snapshot = await fetchPool();
        if (ignore) return;
        setPool(snapshot.pool);
        setMiners(snapshot.miners);
        setBlocks(snapshot.blocks);
        setError(null);
      } catch {
        if (ignore) return;
        setError("Could not load miners.");
      } finally {
        pending = false;
        if (!ignore) setReady(true);
      }
    }

    void load();
    const timer = window.setInterval(() => void load(), POLL_MS);
    return () => {
      ignore = true;
      window.clearInterval(timer);
    };
  }, []);

  const minerIds = miners.map((miner) => minerKey(miner)).join("\n");

  useEffect(() => {
    if (!minerIds) return;
    let ignore = false;
    let pending = false;

    async function load() {
      const current = minersRef.current;
      if (!current.length || pending) return;
      pending = true;
      try {
        await fetchHistories(current, Date.now() - HISTORY_WINDOW_MS, (key, points) => {
          if (ignore) return;
          setHistories((previous) => {
            const next = new Map(previous);
            next.set(key, points);
            return next;
          });
        });
      } catch {
        // The chart keeps the last series. The miner list stays on the fast poll.
      } finally {
        pending = false;
      }
    }

    void load();
    const timer = window.setInterval(() => void load(), HISTORY_MS);
    return () => {
      ignore = true;
      window.clearInterval(timer);
    };
  }, [minerIds]);

  const value = useMemo(
    () => ({ pool, miners, blocks, error, ready, histories }),
    [pool, miners, blocks, error, ready, histories],
  );

  return <PoolContext.Provider value={value}>{children}</PoolContext.Provider>;
}

export function useMiners() {
  const store = useContext(PoolContext);
  if (!store) throw new Error("useMiners must be used within PoolProvider");
  return store;
}
