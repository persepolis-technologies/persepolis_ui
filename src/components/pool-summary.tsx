"use client";

import { Flex, Skeleton, Text } from "@chakra-ui/react";
import { formatDifficulty, formatRateParts } from "@/lib/hashrate";
import { useMiners } from "@/lib/use-miners";

const FIELD_WIDTHS = ["4rem", "2.75rem", "3.5rem", "4.75rem"];

export function PoolSummary() {
  const { pool, miners, error, ready } = useMiners();
  const best = miners.reduce(
    (max, miner) => (miner.bestDifficulty > max ? miner.bestDifficulty : max),
    0n,
  );
  const rate = pool ? formatRateParts(pool.totalHashrateHs) : null;

  if (!ready) return <SummarySkeleton />;
  if (!pool || !rate) {
    return error ? (
      <Text mt="3" fontSize="sm" color="accent" role="alert">
        {error}
      </Text>
    ) : null;
  }

  const parts = [
    `${rate.value} ${rate.unit}`,
    count(pool.activeMinerCount, "miner", "miners"),
    count(pool.addressCount, "address", "addresses"),
  ];
  if (best > 0n) parts.push(`best ${formatDifficulty(best)}`);

  return (
    <>
      <Text mt="3" fontSize="sm" color="fg.muted">
        {parts.join(" · ")}
      </Text>
      {error ? (
        <Text mt="2" fontSize="sm" color="accent" role="alert">
          {error}
        </Text>
      ) : null}
    </>
  );
}

function SummarySkeleton() {
  return (
    <Flex mt="3" align="center" gap="1" aria-busy="true" aria-label="Loading pool figures">
      {FIELD_WIDTHS.map((width, index) => (
        <Flex key={width} align="center" gap="1">
          {index > 0 ? (
            <Text fontSize="sm" color="fg.muted" aria-hidden="true">
              ·
            </Text>
          ) : null}
          <Skeleton h="4" w={width} rounded="md" />
        </Flex>
      ))}
    </Flex>
  );
}

function count(value: bigint, singular: string, plural: string): string {
  return `${value.toString()} ${value === 1n ? singular : plural}`;
}
