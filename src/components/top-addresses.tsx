"use client";

import NextLink from "next/link";
import { Box, Flex, Text } from "@chakra-ui/react";
import { addressHref } from "@/components/search-form";
import { isMining, type Miner } from "@/lib/canister";
import { formatDifficulty, formatRate } from "@/lib/hashrate";
import { useMiners } from "@/lib/use-miners";

type AddressRow = {
  address: string;
  hashrateHs: bigint;
};

export function TopAddresses() {
  const { pool, miners, error, ready } = useMiners();
  const rows = ready ? groupAddresses(miners) : [];
  const hashing = pool?.activeMinerCount ?? miners
    .filter((miner) => isMining(miner))
    .reduce((sum, miner) => sum + miner.deviceCount, 0n);
  const best = miners.reduce(
    (max, miner) => (miner.bestDifficulty > max ? miner.bestDifficulty : max),
    0n,
  );

  return (
    <Box
      as="section"
      mt={{ base: "8", sm: "10" }}
      aria-labelledby="miners-heading"
      px={{ base: "4", sm: "5" }}
      py={{ base: "4", sm: "5" }}
      borderWidth="1px"
      borderColor="#e6dfd4"
      bg="#f7f4ee"
      rounded="lg"
      maxW="100%"
    >
      <Text id="miners-heading" as="h2" fontFamily="heading" fontSize={{ base: "xl", sm: "2xl" }}>
        Miners
      </Text>
      {!ready ? (
        <Box mt="4" aria-busy="true" aria-label="Loading miners">
          <Flex gap="5" wrap="wrap">
            <Box h="5" w="7.5rem" rounded="md" bg="#efeae2" />
            <Box h="5" w="8.5rem" rounded="md" bg="#efeae2" />
          </Flex>
          <Box mt="4" h="10" rounded="lg" bg="#efeae2" />
        </Box>
      ) : (
        <Flex mt="3" gap={{ base: "3", sm: "6" }} wrap="wrap" align="baseline">
          <PoolStat value={hashing.toString()} label={hashing === 1n ? "Miner hashing" : "Miners hashing"} />
          {best > 0n ? <PoolStat value={formatDifficulty(best)} label="Best difficulty" /> : null}
        </Flex>
      )}
      {!ready ? null : error && rows.length === 0 ? (
        <Text mt="4" fontSize="sm" color="accent" role="alert">
          {error}
        </Text>
      ) : rows.length === 0 ? (
        <Text mt="4" fontSize="sm" color="fg.muted">
          No miners yet.
        </Text>
      ) : (
        <Box as="ul" m="0" mt="4" p="0" display="flex" flexDirection="column" gap="2" css={{ listStyle: "none" }}>
          {rows.map((row) => (
            <AddressLink key={row.address} row={row} />
          ))}
        </Box>
      )}
    </Box>
  );
}

function PoolStat({ value, label }: { value: string; label: string }) {
  return (
    <Text fontSize="sm" color="fg.muted">
      <Text as="span" fontFamily="mono" color="fg">
        {value}
      </Text>{" "}
      {label}
    </Text>
  );
}

function AddressLink({ row }: { row: AddressRow }) {
  const live = row.hashrateHs > 0n;
  return (
    <Box as="li" maxW="100%">
      <Flex
        asChild
        align="center"
        gap="3"
        minH="10"
        px="3"
        borderWidth="1px"
        borderColor="#e6dfd4"
        bg="#f7f4ee"
        rounded="lg"
        color="fg"
        textDecoration="none"
        opacity={live ? 1 : 0.55}
        _hover={{ bg: "#efeae2" }}
      >
        <NextLink href={addressHref(row.address)} title={row.address}>
          <Text
            as="span"
            minW="0"
            flex="1"
            overflow="hidden"
            textOverflow="ellipsis"
            whiteSpace="nowrap"
            fontFamily="mono"
            fontSize="sm"
          >
            {row.address}
          </Text>
          <Text as="span" flexShrink={0} fontFamily="mono" fontSize="sm" color="fg.muted">
            {live ? formatRate(row.hashrateHs) : "—"}
          </Text>
        </NextLink>
      </Flex>
    </Box>
  );
}

function groupAddresses(miners: Miner[]): AddressRow[] {
  const byAddress = new Map<string, bigint>();
  for (const miner of miners) {
    if (!miner.btcAddress) continue;
    const current = byAddress.get(miner.btcAddress) ?? 0n;
    byAddress.set(miner.btcAddress, current + (isMining(miner) ? miner.hashrateHs : 0n));
  }
  return [...byAddress.entries()]
    .map(([address, hashrateHs]) => ({ address, hashrateHs }))
    .sort((a, b) => {
      if (a.hashrateHs !== b.hashrateHs) return a.hashrateHs > b.hashrateHs ? -1 : 1;
      return a.address.localeCompare(b.address);
    });
}
