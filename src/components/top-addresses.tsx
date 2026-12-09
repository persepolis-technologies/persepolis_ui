"use client";

import NextLink from "next/link";
import { Box, Flex, Skeleton, Text, VisuallyHidden } from "@chakra-ui/react";
import { addressHref } from "@/components/search-form";
import { isMining, type Miner } from "@/lib/canister";
import { formatDifficulty, formatRate } from "@/lib/hashrate";
import { useMiners } from "@/lib/use-miners";

const LIMIT = 5;
const TAIL = 6;

type RankedAddress = {
  address: string;
  hashrateHs: bigint;
  bestDifficulty: bigint;
};

export function TopAddresses() {
  const { miners, ready } = useMiners();
  if (!ready) return <AddressSkeleton />;

  const ranked = rankAddresses(miners);
  const mining = ranked.some((row) => row.hashrateHs > 0n);
  const rows = ranked
    .filter((row) => (mining ? row.hashrateHs > 0n : row.bestDifficulty > 0n))
    .slice(0, LIMIT);
  if (rows.length === 0) return null;

  const label = mining ? "Mining now" : "Best difficulty";

  return (
    <Box as="section" mt="8" aria-labelledby="pool-addresses">
      <Text id="pool-addresses" as="h2" m="0" fontSize="sm" fontWeight="normal" color="fg.muted">
        {label}
      </Text>
      <Box as="ul" m="0" mt="1" p="0" css={{ listStyle: "none" }}>
        {rows.map((row) => (
          <Box as="li" key={row.address} maxW="100%">
            <Flex
              asChild
              align="baseline"
              gap="4"
              py="2"
              w={{ base: "full", sm: "fit-content" }}
              maxW="100%"
              color="fg"
              textDecoration="none"
              _hover={{ color: "accent" }}
            >
              <NextLink href={addressHref(row.address)} title={row.address}>
                <AddressText address={row.address} />
                <VisuallyHidden>{row.address}</VisuallyHidden>
                <Text as="span" flexShrink={0} fontFamily="mono" fontSize="sm" color="fg.muted">
                  {mining ? formatRate(row.hashrateHs) : formatDifficulty(row.bestDifficulty)}
                </Text>
              </NextLink>
            </Flex>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function AddressText({ address }: { address: string }) {
  const tailCount = address.length > 18 ? TAIL : 0;
  const head = address.slice(0, address.length - tailCount);
  const tail = address.slice(address.length - tailCount);

  return (
    <Flex
      as="span"
      aria-hidden="true"
      flex={{ base: "1", sm: "0 1 auto" }}
      minW="0"
      align="baseline"
      fontFamily="mono"
      fontSize="sm"
    >
      <Box as="span" minW="0" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
        {head}
      </Box>
      {tail ? (
        <Box as="span" flexShrink={0}>
          {tail}
        </Box>
      ) : null}
    </Flex>
  );
}

function AddressSkeleton() {
  return (
    <Box mt="8" aria-busy="true" aria-label="Loading addresses">
      <Skeleton h="4" w="5.5rem" rounded="md" />
      <Skeleton mt="3" h="4" w="full" maxW="22rem" rounded="md" />
    </Box>
  );
}

function rankAddresses(miners: Miner[]): RankedAddress[] {
  const byAddress = new Map<string, RankedAddress>();
  for (const miner of miners) {
    if (!miner.btcAddress) continue;
    const row = byAddress.get(miner.btcAddress) ?? {
      address: miner.btcAddress,
      hashrateHs: 0n,
      bestDifficulty: 0n,
    };
    if (isMining(miner)) row.hashrateHs += miner.hashrateHs;
    if (miner.bestDifficulty > row.bestDifficulty) row.bestDifficulty = miner.bestDifficulty;
    byAddress.set(miner.btcAddress, row);
  }
  return [...byAddress.values()].sort((a, b) => {
    if (a.hashrateHs !== b.hashrateHs) return a.hashrateHs > b.hashrateHs ? -1 : 1;
    if (a.bestDifficulty !== b.bestDifficulty) return a.bestDifficulty > b.bestDifficulty ? -1 : 1;
    return a.address.localeCompare(b.address);
  });
}
