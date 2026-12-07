"use client";

import { Box, Flex, Grid, Skeleton, Text, VisuallyHidden } from "@chakra-ui/react";
import { BlocksPanel } from "@/components/blocks-panel";
import { HashrateChart } from "@/components/hashrate-chart";
import { Stat } from "@/components/stat";
import { StatusDot } from "@/components/status-dot";
import { isMining, minerKey, resolveAddress, type Miner } from "@/lib/canister";
import { formatAgo, formatDifficulty, formatRate, sumHistories } from "@/lib/hashrate";
import { useMiners } from "@/lib/use-miners";

export function AddressBoard({ address }: { address: string }) {
  const { miners, blocks, error, ready, histories } = useMiners();
  const resolved = resolveAddress(address, miners);
  const owned = miners.filter((miner) => miner.btcAddress === resolved);
  const found = blocks.filter((block) => sameAddress(block.btcAddress, resolved));
  const live = owned.filter((miner) => isMining(miner));
  const inactive = owned.filter((miner) => !isMining(miner));
  const hashrate = live.reduce((sum, miner) => sum + miner.hashrateHs, 0n);
  const best = owned.reduce(
    (max, miner) => (miner.bestDifficulty > max ? miner.bestDifficulty : max),
    0n,
  );
  const historyLoaded = owned.every((miner) => histories.has(minerKey(miner)));
  const series = historyLoaded
    ? sumHistories(owned.map((miner) => histories.get(minerKey(miner)) ?? []))
    : [];

  return (
    <Box mt={{ base: "8", sm: "10" }}>
      <BlocksPanel blocks={found} />
      <Grid templateColumns={{ base: "1fr 1fr", lg: "repeat(4, 1fr)" }} gap={{ base: "5", sm: "8" }} mt={found.length ? { base: "8", sm: "10" } : "0"}>
        <Stat label="Hashrate" value={formatRate(hashrate)} loading={!ready} />
        <Stat label="Miners" value={String(live.length)} loading={!ready} />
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
          {live.length > 0 ? (
            <MinerTable miners={live.slice().sort(byHashrate)} />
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

function MinerTable({ miners, tight = false }: { miners: Miner[]; tight?: boolean }) {
  return (
    <Box as="table" w="full" mt={tight ? "4" : { base: "8", sm: "10" }} fontSize="sm" css={{ borderCollapse: "collapse" }}>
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
          <MinerRow key={minerKey(miner)} miner={miner} />
        ))}
      </Box>
    </Box>
  );
}

function MinerRow({ miner }: { miner: Miner }) {
  const quiet = miner.paused || !miner.active;
  return (
    <Box as="tr" borderTopWidth="1px" borderColor="border">
      <Box as="td" py="3" pr="4">
        <Flex as="span" align="center" gap="2">
          <StatusDot live={!quiet} />
          <VisuallyHidden>{quiet ? "Inactive" : "Active"}</VisuallyHidden>
          {miner.name}
          {miner.paused ? (
            <Text as="span" color="fg.muted">
              Paused
            </Text>
          ) : null}
        </Flex>
      </Box>
      <Box as="td" py="3" pr="4" textAlign="right" fontFamily="mono">
        {quiet ? "—" : formatRate(miner.hashrateHs)}
      </Box>
      <Box as="td" py="3" pr="4" textAlign="right" fontFamily="mono" color="fg.muted">
        {formatDifficulty(miner.bestDifficulty)}
      </Box>
      <Box as="td" py="3" textAlign="right" color="fg.muted">
        {formatAgo(miner.lastSeen)}
      </Box>
    </Box>
  );
}

