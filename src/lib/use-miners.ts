"use client";

import { useEffect, useRef, useState } from "react";
import {
  fetchHistories,
  fetchPool,
  minerKey,
  type HashratePoint,
  type FoundBlock,
  type Miner,
  type PoolSnapshot,
} from "@/lib/canister";

const POLL_MS = 3_000;
const HISTORY_MS = 60_000;
const HISTORY_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export function useMiners({ history = true }: { history?: boolean } = {}) {
  const [pool, setPool] = useState<PoolSnapshot | null>(null);
  const [miners, setMiners] = useState<Miner[]>([]);
  const [blocks, setBlocks] = useState<FoundBlock[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [histories, setHistories] = useState<Map<string, HashratePoint[]>>(new Map());
  const [historyReady, setHistoryReady] = useState(false);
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
    if (!history) return;
    let ignore = false;
    let pending = false;

    async function load() {
      const current = minersRef.current;
      if (!current.length || pending) return;
      pending = true;
      try {
        const series = await fetchHistories(current, Date.now() - HISTORY_WINDOW_MS);
        if (!ignore) setHistories(series);
      } catch {
        // The chart keeps the last series. The miner list stays on the fast poll.
      } finally {
        pending = false;
        if (!ignore) setHistoryReady(true);
      }
    }

    void load();
    const timer = window.setInterval(() => void load(), HISTORY_MS);
    return () => {
      ignore = true;
      window.clearInterval(timer);
    };
  }, [history, minerIds]);

  return { pool, miners, blocks, error, ready, histories, historyReady };
}
