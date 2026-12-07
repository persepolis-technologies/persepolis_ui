"use client";

import { Skeleton, Text } from "@chakra-ui/react";
import { formatDifficulty, formatRateParts } from "@/lib/hashrate";
import { useMiners } from "@/lib/use-miners";

export function PoolSummary() {
  const { pool, miners, error, ready } = useMiners({ history: false });
  const best = miners.reduce(
    (max, miner) => (miner.bestDifficulty > max ? miner.bestDifficulty : max),
    0n,
  );
  const rate = pool ? formatRateParts(pool.totalHashrateHs) : null;

  if (!ready) return <Skeleton mt="3" h="4" maxW="20rem" rounded="md" />;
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

function count(value: bigint, singular: string, plural: string): string {
  return `${value.toString()} ${value === 1n ? singular : plural}`;
}
