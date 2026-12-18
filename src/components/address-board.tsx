"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Flex, Grid, Skeleton, Text, VisuallyHidden } from "@chakra-ui/react";
import { BlocksPanel } from "@/components/blocks-panel";
import { HashrateChart } from "@/components/hashrate-chart";
import { MinerControls } from "@/components/miner-controls";
import { Stat } from "@/components/stat";
import { StatusDot } from "@/components/status-dot";
import { useAuth } from "@/lib/auth";
import {
  fetchCanControl,
  fetchIntent,
  isMining,
  minerKey,
  resolveAddress,
  type IntentView,
  type Miner,
} from "@/lib/canister";
import { formatAgo, formatDifficulty, formatRate, sumHistories } from "@/lib/hashrate";
import { useMiners } from "@/lib/use-miners";

export function AddressBoard({ address }: { address: string }) {
  const { miners, blocks, error, ready, histories } = useMiners();
  const { identity } = useAuth();
  const resolved = resolveAddress(address, miners);
  const owned = miners.filter((miner) => miner.btcAddress === resolved);
  const found = blocks.filter((block) => sameAddress(block.btcAddress, resolved));
  const live = owned.filter((miner) => isMining(miner));
  const inactive = owned.filter((miner) => !isMining(miner));
  const hashrate = live.reduce((sum, miner) => sum + miner.hashrateHs, 0n);
  const liveDevices = live.reduce((sum, miner) => sum + miner.deviceCount, 0n);
  const best = owned.reduce(
    (max, miner) => (miner.bestDifficulty > max ? miner.bestDifficulty : max),
    0n,
  );
  const historyLoaded = owned.every((miner) => histories.has(minerKey(miner)));
  const series = historyLoaded
    ? sumHistories(owned.map((miner) => histories.get(minerKey(miner)) ?? []))
    : [];
  const liveKey = live.map(minerKey).sort().join("|");
  const [controllable, setControllable] = useState<Set<string>>(new Set());
  const [rebooting, setRebooting] = useState<Set<string>>(new Set());
  const [intents, setIntents] = useState<Record<string, IntentView | null>>({});
  const intentsRef = useRef(intents);
  const reloadControls = useRef<() => void>(() => {});

  useEffect(() => {
    if (!identity || live.length === 0) {
      setControllable(new Set());
      setRebooting(new Set());
      setIntents({});
      intentsRef.current = {};
      reloadControls.current = () => {};
      return;
    }
    const signedIn = identity;
    const targets = live;
    let ignore = false;
    async function load() {
      const next = new Set<string>();
      const nextIntents: Record<string, IntentView | null> = {};
      await Promise.all(
        targets.map(async (miner) => {
          try {
            if (!(await fetchCanControl(signedIn, miner))) return;
            const key = minerKey(miner);
            const intent = await fetchIntent(signedIn, miner);
            next.add(key);
            nextIntents[key] = intent;
          } catch {
            // The live canister may not expose pairing yet. Leave the row closed.
          }
        }),
      );
      if (ignore) return;
      const merged: Record<string, IntentView | null> = {};
      const pending = new Set<string>();
      for (const key of next) {
        const intent = fresherIntent(intentsRef.current[key], nextIntents[key] ?? null);
        merged[key] = intent;
        if (intent?.status === "pending") pending.add(key);
      }
      intentsRef.current = merged;
      setControllable(next);
      setIntents(merged);
      setRebooting(pending);
    }
    reloadControls.current = () => {
      void load();
    };
    void load();
    const timer = window.setInterval(() => void load(), 3000);
    return () => {
      ignore = true;
      reloadControls.current = () => {};
      window.clearInterval(timer);
    };
  }, [identity, liveKey]);

  function rememberIntent(key: string, intent: IntentView) {
    const next = fresherIntent(intentsRef.current[key], intent) ?? intent;
    intentsRef.current = { ...intentsRef.current, [key]: next };
    setIntents(intentsRef.current);
    setRebooting((current) => {
      const pending = new Set(current);
      if (next.status === "pending") pending.add(key);
      else pending.delete(key);
      return pending;
    });
  }

  return (
    <Box mt={{ base: "8", sm: "10" }}>
      <BlocksPanel blocks={found} />
      <Grid templateColumns={{ base: "1fr 1fr", lg: "repeat(4, 1fr)" }} gap={{ base: "5", sm: "8" }} mt={found.length ? { base: "8", sm: "10" } : "0"}>
        <Stat label="Hashrate" value={formatRate(hashrate)} loading={!ready} />
        <Stat label="Miners" value={liveDevices.toString()} loading={!ready} />
        <Stat
          label="Best difficulty"
          value={owned.length ? formatDifficulty(best) : "—"}
          loading={!ready}
        />
        <Stat
          label="Blocks"
          value={String(found.length)}
          loading={!ready}
          accent={found.length > 0}
        />
      </Grid>
      {error ? (
        <Text mt="6" fontSize="sm" color="accent" role="alert">
          {error}
        </Text>
      ) : null}
      {!ready ? (
        <Box mt={{ base: "8", sm: "10" }}>
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} h="8" mt="3" rounded="md" />
          ))}
        </Box>
      ) : null}
      {ready && owned.length === 0 ? (
        <Text mt={{ base: "8", sm: "10" }} fontSize="sm" color="fg.muted">
          No miners for this address.
        </Text>
      ) : null}
      {owned.length > 0 ? (
        <Box mt={{ base: "8", sm: "10" }}>
          <HashrateChart points={series} loading={!historyLoaded} compact />
          {controllable.size > 0 ? (
            <Text mt={{ base: "8", sm: "10" }} fontSize="sm" color="fg.muted">
              Select a miner to open its controls.
            </Text>
          ) : null}
          {live.length > 0 ? (
            <MinerTable
              miners={live.slice().sort(byHashrate)}
              interactive
              controllable={controllable}
              rebooting={rebooting}
              intents={intents}
              onIntent={rememberIntent}
              onOpen={() => reloadControls.current()}
              spaced={controllable.size === 0}
            />
          ) : null}
          {inactive.length > 0 ? (
            <Box mt={{ base: "8", sm: "10" }}>
              <Text fontSize="sm">Inactive miners</Text>
              <Text mt="1" fontSize="sm" color="fg.muted" maxW="40rem">
                Not seen in the last 3 minutes. They may be off or disconnected.
              </Text>
              <MinerTable miners={inactive.slice().sort(byLastSeen)} tight />
            </Box>
          ) : null}
        </Box>
      ) : null}
    </Box>
  );
}

function LockIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="3.25" y="7" width="9.5" height="6.5" rx="1.4" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5.4 7V5.35a2.6 2.6 0 0 1 5.2 0V7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function UnlockIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="3.25" y="7" width="9.5" height="6.5" rx="1.4" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5.4 7V5.35a2.6 2.6 0 0 1 4.7-1.55" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function sameAddress(stored: string, asked: string): boolean {
  if (stored === asked) return true;
  return asked.toLowerCase().startsWith("bc1") && stored === asked.toLowerCase();
}

function byHashrate(a: Miner, b: Miner): number {
  return a.hashrateHs === b.hashrateHs ? a.name.localeCompare(b.name) : a.hashrateHs > b.hashrateHs ? -1 : 1;
}

function byLastSeen(a: Miner, b: Miner): number {
  return a.lastSeen === b.lastSeen ? a.name.localeCompare(b.name) : a.lastSeen > b.lastSeen ? -1 : 1;
}

function fresherIntent(current: IntentView | null | undefined, incoming: IntentView | null): IntentView | null {
  if (!current) return incoming;
  if (!incoming) return current.status === "pending" ? current : incoming;
  if (incoming.id !== current.id) return incoming.id > current.id ? incoming : current;
  if (current.status !== "pending" && incoming.status === "pending") return current;
  return incoming;
}

function MinerTable({
  miners,
  tight = false,
  interactive = false,
  controllable,
  rebooting,
  intents,
  onIntent,
  onOpen,
  spaced = false,
}: {
  miners: Miner[];
  tight?: boolean;
  interactive?: boolean;
  controllable?: Set<string>;
  rebooting?: Set<string>;
  intents?: Record<string, IntentView | null>;
  onIntent?: (key: string, intent: IntentView) => void;
  onOpen?: () => void;
  spaced?: boolean;
}) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const selected =
    interactive && openKey && controllable?.has(openKey)
      ? (miners.find((miner) => minerKey(miner) === openKey) ?? null)
      : null;

  useEffect(() => {
    if (openKey && !controllable?.has(openKey)) setOpenKey(null);
  }, [controllable, openKey]);

  return (
    <>
      <Box
        as="table"
        w="full"
        mt={tight ? "4" : spaced ? { base: "8", sm: "10" } : "3"}
        fontSize="sm"
        css={{ borderCollapse: "separate", borderSpacing: "0 8px" }}
      >
        <Box as="thead">
          <Box as="tr" color="fg.muted" textAlign="left">
            <Box as="th" fontWeight="normal" py="2" pr="4">
              Miner
            </Box>
            <Box as="th" fontWeight="normal" py="2" pr="4" textAlign="right">
              Hashrate
            </Box>
            <Box as="th" fontWeight="normal" py="2" pr="4" textAlign="right">
              Best difficulty
            </Box>
            <Box as="th" fontWeight="normal" py="2" textAlign="right">
              Seen
            </Box>
          </Box>
        </Box>
        <Box as="tbody">
          {miners.map((miner) => (
            <MinerRow
              key={minerKey(miner)}
              miner={miner}
              quiet={!interactive}
              locked={interactive && !controllable?.has(minerKey(miner))}
              rebooting={rebooting?.has(minerKey(miner)) ?? false}
              onOpen={
                interactive && controllable?.has(minerKey(miner))
                  ? () => {
                      setOpenKey(minerKey(miner));
                      onOpen?.();
                    }
                  : undefined
              }
            />
          ))}
        </Box>
      </Box>
      {interactive ? (
        <MinerControls
          miner={selected}
          intent={selected ? (intents?.[minerKey(selected)] ?? null) : null}
          onIntent={(intent) => {
            if (openKey) onIntent?.(openKey, intent);
          }}
          onClose={() => setOpenKey(null)}
        />
      ) : null}
    </>
  );
}

function MinerRow({
  miner,
  quiet,
  locked = false,
  rebooting = false,
  onOpen,
}: {
  miner: Miner;
  quiet: boolean;
  locked?: boolean;
  rebooting?: boolean;
  onOpen?: () => void;
}) {

  return (
    <Box
      as="tr"
      color={quiet || locked ? "fg.muted" : "fg"}
      cursor={onOpen ? "pointer" : "default"}
      opacity={quiet || locked ? 0.55 : 1}
      tabIndex={onOpen ? 0 : undefined}
      role={onOpen ? "button" : undefined}
      aria-disabled={quiet || locked ? true : undefined}
      aria-label={
        onOpen
          ? `Open controls for ${miner.name}`
          : locked
            ? `${miner.name}, controls locked`
            : undefined
      }
      onClick={onOpen}
      onKeyDown={
        onOpen
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onOpen();
              }
            }
          : undefined
      }
      css={{
        "& td": {
          height: "40px",
          borderTop: "1px solid #e6dfd4",
          borderBottom: "1px solid #e6dfd4",
          background: "#f7f4ee",
        },
        "& td:first-of-type": {
          borderLeft: "1px solid #e6dfd4",
          borderTopLeftRadius: "8px",
          borderBottomLeftRadius: "8px",
        },
        "& td:last-of-type": {
          borderRight: "1px solid #e6dfd4",
          borderTopRightRadius: "8px",
          borderBottomRightRadius: "8px",
        },
        ...(onOpen
          ? {
              "&:hover td": {
                background: "#efeae2",
              },
            }
          : {}),
      }}
    >
      <Box as="td" py="2" pl="3" pr="4" verticalAlign="middle">
        <Flex as="span" align="center" gap="2" wrap="nowrap">
          <StatusDot live={!quiet} pending={rebooting} />
          <VisuallyHidden>{rebooting ? "Rebooting" : quiet ? "Inactive" : "Active"}</VisuallyHidden>
          <Box as="span" whiteSpace="nowrap">
            {miner.name}
          </Box>
          {miner.deviceCount > 1n ? (
            <Text as="span" color="fg.muted" whiteSpace="nowrap">
              {miner.deviceCount.toString()} miners
            </Text>
          ) : null}
          {!quiet ? (
            <Box as="span" display="inline-flex" flexShrink={0} color="fg.muted" aria-hidden="true">
              {locked ? <LockIcon /> : <UnlockIcon />}
            </Box>
          ) : null}
          {miner.paused ? (
            <Text as="span" color="fg.muted" whiteSpace="nowrap">
              Paused
            </Text>
          ) : null}
        </Flex>
      </Box>
      <Box as="td" py="2" pr="4" textAlign="right" fontFamily="mono" verticalAlign="middle">
        {quiet ? "—" : formatRate(miner.hashrateHs)}
      </Box>
      <Box as="td" py="2" pr="4" textAlign="right" fontFamily="mono" color="fg.muted" verticalAlign="middle">
        {formatDifficulty(miner.bestDifficulty)}
      </Box>
      <Box as="td" py="2" pr="3" textAlign="right" color="fg.muted" verticalAlign="middle">
        {formatAgo(miner.lastSeen)}
      </Box>
    </Box>
  );
}

