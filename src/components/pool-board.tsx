"use client";

import { Box, Flex, Grid, Skeleton, Text } from "@chakra-ui/react";
import { BlocksPanel } from "@/components/blocks-panel";
import { HashrateChart } from "@/components/hashrate-chart";
import { AddressLink } from "@/components/search-form";
import { minerKey, type FoundBlock, type Miner } from "@/lib/canister";
import { formatRate, sumHistories, type ChartPoint } from "@/lib/hashrate";
import { useMiners } from "@/lib/use-miners";

type AddressRow = {
  btcAddress: string;
  minerCount: number;
  hashrateHs: bigint;
  blockCount: number;
};

export function PoolBoard() {
  const { pool, miners, blocks, error, ready, histories, historyReady } = useMiners();
  const rows = rankAddresses(miners, blocks);
  const series = historyReady ? poolSeries(miners, histories) : [];

  return (
    <Box>
      <BlocksPanel blocks={blocks} showAddress />
    <Grid templateColumns={{ base: "1fr", lg: "1.15fr 0.85fr" }} gap="10" mt="10" alignItems="start">
      <Box>
        <Flex align="baseline" justify="space-between" gap="4">
          <Text fontSize="sm" color="fg.muted">
            Total hashrate
          </Text>
          {!ready && !pool ? (
            <Skeleton h="8" w="28" rounded="md" />
          ) : (
            <Text fontFamily="mono" fontSize="2xl">
              {pool ? formatRate(pool.totalHashrateHs) : "—"}
            </Text>
          )}
        </Flex>
        <Box mt="4">
          <HashrateChart
            points={series}
            loading={!historyReady && !(ready && miners.length === 0)}
          />
        </Box>
      </Box>
      <Box>
        {error ? (
          <Text fontSize="sm" color="accent" role="alert">
            {error}
          </Text>
        ) : null}
        <Box as="table" w="full" fontSize="sm" css={{ borderCollapse: "collapse" }}>
          <Box as="thead">
            <Box as="tr" color="fg.muted" textAlign="left">
              <Box as="th" fontWeight="normal" py="2" pr="4">
                Address
              </Box>
              <Box as="th" fontWeight="normal" py="2" pr="4" whiteSpace="nowrap">
                Miners
              </Box>
              <Box as="th" fontWeight="normal" py="2" pr="4" textAlign="right" whiteSpace="nowrap">
                Blocks
              </Box>
              <Box as="th" fontWeight="normal" py="2" textAlign="right" whiteSpace="nowrap">
                Hashrate
              </Box>
            </Box>
          </Box>
          <Box as="tbody">
            {rows.map((row) => (
              <Box as="tr" key={row.btcAddress} borderTopWidth="1px" borderColor="border">
                <Box as="td" py="3" pr="4">
                  <AddressLink address={row.btcAddress} />
                </Box>
                <Box as="td" py="3" pr="4" color="fg.muted" whiteSpace="nowrap">
                  {row.minerCount}
                </Box>
                <Box as="td" py="3" pr="4" textAlign="right" fontFamily="mono" color={row.blockCount > 0 ? "accent" : "fg.muted"}>
                  {row.blockCount > 0 ? row.blockCount : "—"}
                </Box>
                <Box as="td" py="3" textAlign="right" fontFamily="mono" whiteSpace="nowrap">
                  {row.hashrateHs > 0n ? formatRate(row.hashrateHs) : "—"}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
        {ready && rows.length === 0 ? (
          <Text mt="4" fontSize="sm" color="fg.muted">
            No miners yet.
          </Text>
        ) : null}
        {!ready && rows.length === 0 ? (
          <Box mt="3">
            {[0, 1, 2, 3].map((row) => (
              <Skeleton key={row} h="8" mt="3" rounded="md" />
            ))}
          </Box>
        ) : null}
      </Box>
    </Grid>
    </Box>
  );
}

function rankAddresses(miners: Miner[], blocks: FoundBlock[]): AddressRow[] {
  const rows = new Map<string, AddressRow>();
  for (const miner of miners) {
    const row = rows.get(miner.btcAddress) ?? {
      btcAddress: miner.btcAddress,
      minerCount: 0,
      hashrateHs: 0n,
      blockCount: 0,
    };
    row.minerCount += 1;
    if (miner.active && !miner.paused) row.hashrateHs += miner.hashrateHs;
    rows.set(miner.btcAddress, row);
  }
  for (const block of blocks) {
    const row = rows.get(block.btcAddress) ?? {
      btcAddress: block.btcAddress,
      minerCount: 0,
      hashrateHs: 0n,
      blockCount: 0,
    };
    row.blockCount += 1;
    rows.set(block.btcAddress, row);
  }
  return [...rows.values()].sort((a, b) =>
    a.hashrateHs === b.hashrateHs
      ? a.btcAddress.localeCompare(b.btcAddress)
      : a.hashrateHs > b.hashrateHs
        ? -1
        : 1,
  );
}

function poolSeries(miners: Miner[], histories: Map<string, { at: bigint; hashrateHs: bigint }[]>): ChartPoint[] {
  const selected = miners.map((miner) => histories.get(minerKey(miner)) ?? []);
  return sumHistories(selected);
}
