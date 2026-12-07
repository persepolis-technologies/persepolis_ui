"use client";

import { Box, Flex, Skeleton, Text } from "@chakra-ui/react";
import { formatDifficulty, formatRateParts } from "@/lib/hashrate";
import { useMiners } from "@/lib/use-miners";

export function PoolSummary() {
  const { pool, miners, error, ready } = useMiners({ history: false });
  const best = miners.reduce(
    (max, miner) => (miner.bestDifficulty > max ? miner.bestDifficulty : max),
    0n,
  );
  const rate = pool ? formatRateParts(pool.totalHashrateHs) : null;

  return (
    <Box mt="auto" pt="10" borderTopWidth="1px" borderColor="border">
      <Flex
        flexDirection={{ base: "column", md: "row" }}
        alignItems={{ base: "stretch", md: "flex-end" }}
        justifyContent="space-between"
        gap={{ base: "8", md: "10" }}
      >
        <Box>
          {ready && rate ? (
            <Flex align="baseline" gap="2">
              <Text fontFamily="mono" fontSize={{ base: "4xl", md: "5xl" }} lineHeight="1">
                {rate.value}
              </Text>
              <Text fontFamily="mono" fontSize="lg" color="fg.muted">
                {rate.unit}
              </Text>
            </Flex>
          ) : (
            <Skeleton h="12" w="48" rounded="md" />
          )}
          <Text mt="2" fontSize="sm" color="fg.muted">
            Total hashrate
          </Text>
        </Box>
        <Flex gap={{ base: "6", sm: "10" }}>
          <Fact label="Miners" value={pool ? String(pool.activeMinerCount) : "—"} loading={!ready} />
          <Fact label="Addresses" value={pool ? String(pool.addressCount) : "—"} loading={!ready} />
          <Fact
            label="Best difficulty"
            value={miners.length ? formatDifficulty(best) : "—"}
            loading={!ready}
          />
        </Flex>
      </Flex>
      {error ? (
        <Text mt="6" fontSize="sm" color="accent" role="alert">
          {error}
        </Text>
      ) : null}
    </Box>
  );
}

function Fact({ label, value, loading }: { label: string; value: string; loading?: boolean }) {
  return (
    <Box>
      <Text fontSize="sm" color="fg.muted">
        {label}
      </Text>
      {loading ? (
        <Skeleton mt="2" h="6" w="16" rounded="md" />
      ) : (
        <Text mt="1" fontFamily="mono" fontSize="xl">
          {value}
        </Text>
      )}
    </Box>
  );
}
