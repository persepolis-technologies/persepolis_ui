"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  Input,
  Text,
  VisuallyHidden,
} from "@chakra-ui/react";
import { HashrateChart } from "@/components/hashrate-chart";
import {
  CANISTER_ID,
  fetchAddress,
  fetchHistories,
  fetchPool,
  minerKey,
  resolveAddress,
  type AddressSnapshot,
  type Miner,
  type PoolSnapshot,
} from "@/lib/canister";
import {
  downsample,
  formatAgo,
  formatCount,
  formatDifficulty,
  formatRate,
  sumHistories,
  type ChartPoint,
} from "@/lib/hashrate";

const RANGES = [
  { id: "6h", label: "6h", ms: 6 * 60 * 60 * 1000 },
  { id: "24h", label: "24h", ms: 24 * 60 * 60 * 1000 },
  { id: "7d", label: "7d", ms: 7 * 24 * 60 * 60 * 1000 },
  { id: "30d", label: "30d", ms: 30 * 24 * 60 * 60 * 1000 },
] as const;

type RangeId = (typeof RANGES)[number]["id"];

export function Dashboard() {
  const [range, setRange] = useState<RangeId>("24h");
  const [pool, setPool] = useState<PoolSnapshot | null>(null);
  const [miners, setMiners] = useState<Miner[]>([]);
  const [histories, setHistories] = useState<Map<string, ChartPoint[]>>(new Map());
  const [historyRange, setHistoryRange] = useState<RangeId | null>(null);
  const [poolError, setPoolError] = useState<string | null>(null);
  const [loadingPool, setLoadingPool] = useState(true);
  const [addressQuery, setAddressQuery] = useState("");
  const [address, setAddress] = useState("");
  const [addressStats, setAddressStats] = useState<AddressSnapshot | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [loadingAddress, setLoadingAddress] = useState(false);

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("address");
    if (initial) {
      setAddressQuery(initial);
      setAddress(initial.trim());
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoadingPool(true);
      try {
        const snapshot = await fetchPool();
        if (ignore) return;
        setPool(snapshot.pool);
        setMiners(snapshot.miners);
        setPoolError(null);
        setLoadingPool(false);

        const sinceMs = Date.now() - rangeMs(range);
        const series = await fetchHistories(snapshot.miners, sinceMs);
        if (ignore) return;
        const next = new Map<string, ChartPoint[]>();
        for (const [key, points] of series) {
          next.set(
            key,
            points.map((point) => ({
              at: Number(point.at / 1_000_000n),
              hashrateHs: point.hashrateHs,
            })),
          );
        }
        setHistories(next);
        setHistoryRange(range);
      } catch (error) {
        if (ignore) return;
        setPoolError(error instanceof Error ? error.message : "Could not reach the canister.");
        setLoadingPool(false);
      }
    }

    void load();
    const timer = window.setInterval(() => void load(), 60_000);
    return () => {
      ignore = true;
      window.clearInterval(timer);
    };
  }, [range]);

  useEffect(() => {
    if (!address) {
      setAddressStats(null);
      setAddressError(null);
      return;
    }
    let ignore = false;
    setLoadingAddress(true);
    const resolved = resolveAddress(address, miners);
    void fetchAddress(resolved)
      .then((stats) => {
        if (ignore) return;
        setAddressStats(stats);
        setAddressError(null);
      })
      .catch((error: unknown) => {
        if (ignore) return;
        setAddressStats(null);
        setAddressError(error instanceof Error ? error.message : "Lookup failed.");
      })
      .finally(() => {
        if (!ignore) setLoadingAddress(false);
      });
    return () => {
      ignore = true;
    };
  }, [address, miners]);

  const poolSeries = useMemo(
    () =>
      downsample(
        sumHistories(
          [...histories.values()].map((points) =>
            points.map((point) => ({
              at: BigInt(point.at) * 1_000_000n,
              hashrateHs: point.hashrateHs,
            })),
          ),
        ),
        240,
      ),
    [histories],
  );

  const addressMiners = useMemo(() => {
    if (!addressStats) return [];
    return miners.filter((miner) => miner.btcAddress === addressStats.btcAddress);
  }, [addressStats, miners]);

  const addressSeries = useMemo(() => {
    const selected = addressMiners.map((miner) => histories.get(minerKey(miner)) ?? []);
    return downsample(
      sumHistories(
        selected.map((points) =>
          points.map((point) => ({
            at: BigInt(point.at) * 1_000_000n,
            hashrateHs: point.hashrateHs,
          })),
        ),
      ),
      240,
    );
  }, [addressMiners, histories]);

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const next = addressQuery.trim();
    setAddress(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("address", next);
    else url.searchParams.delete("address");
    window.history.replaceState(null, "", url);
  }

  return (
    <Flex direction="column" gap="10">
      <Grid templateColumns={{ base: "1fr", sm: "repeat(3, 1fr)" }} gap="4">
        <Stat
          label="Miners"
          value={pool ? formatCount(pool.minerCount) : loadingPool ? "…" : "—"}
          detail={
            pool
              ? `${formatCount(pool.activeMinerCount)} live · ${formatCount(pool.addressCount)} addresses`
              : "Workers stored on the canister"
          }
        />
        <Stat
          label="Live hashrate"
          value={pool ? formatRate(pool.totalHashrateHs) : loadingPool ? "…" : "—"}
          detail="Sum of workers heard from in the last three minutes"
        />
        <Stat
          label="Canister"
          value={pool?.paused ? "Paused" : pool ? "Open" : loadingPool ? "…" : "—"}
          detail={pool?.paused ? "Pushes are refused" : CANISTER_ID}
        />
      </Grid>

      {poolError ? (
        <Box
          role="alert"
          borderWidth="1px"
          borderColor="border"
          bg="bg.panel"
          rounded="2xl"
          px="5"
          py="4"
          fontSize="sm"
          color="gold.500"
        >
          {poolError}
        </Box>
      ) : null}

      <Flex direction="column" gap="4">
        <Flex align="center" justify="space-between" gap="3" wrap="wrap">
          <Heading as="h2" size="md">Pool hashrate</Heading>
          <Flex role="group" aria-label="Chart window" gap="2">
            {RANGES.map((item) => {
              const selected = range === item.id;
              return (
                <Button
                  key={item.id}
                  type="button"
                  size="sm"
                  rounded="full"
                  variant="outline"
                  onClick={() => setRange(item.id)}
                  aria-pressed={selected}
                  borderColor={selected ? "gold.500" : "border"}
                  bg={selected ? "gold.500" : "transparent"}
                  color={selected ? "black" : "fg.muted"}
                  _hover={{ bg: selected ? "gold.500" : "bg.muted" }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Flex>
        </Flex>
        <HashrateChart
          points={historyRange === range ? poolSeries : []}
          label="Total pool"
          loading={historyRange !== range}
        />
        <Text fontSize="sm" color="fg.muted">
          Each worker keeps one sample a minute. The line adds those samples together.
        </Text>
      </Flex>

      <Flex direction="column" gap="4">
        <Box>
          <Heading as="h2" size="md">Find a Bitcoin address</Heading>
          <Text mt="2" maxW="2xl" fontSize="sm" lineHeight="1.6" color="fg.muted">
            Look up the workers reporting for one address, their hashrate, and the chart for that address.
          </Text>
        </Box>
        <Flex as="form" onSubmit={onSearch} direction={{ base: "column", sm: "row" }} gap="3">
          <VisuallyHidden>
            <label htmlFor="btc-address">Bitcoin address</label>
          </VisuallyHidden>
          <Input
            id="btc-address"
            value={addressQuery}
            onChange={(event) => setAddressQuery(event.target.value)}
            placeholder="bc1…"
            maxLength={128}
            autoComplete="off"
            spellCheck={false}
            flex="1"
            h="12"
            rounded="full"
            borderColor="border"
            bg="bg.panel"
            px="5"
            fontFamily="mono"
            fontSize="sm"
            _focus={{ borderColor: "gold.500", outline: "none" }}
          />
          <Button
            type="submit"
            h="12"
            px="6"
            rounded="full"
            bg="gold.500"
            color="black"
            fontWeight="medium"
            _hover={{ bg: "gold.500", opacity: 0.9 }}
          >
            Look up
          </Button>
        </Flex>

        {loadingAddress ? (
          <Text fontSize="sm" color="fg.muted">
            Looking up that address…
          </Text>
        ) : null}
        {addressError ? (
          <Text fontSize="sm" color="gold.500" role="alert">
            {addressError}
          </Text>
        ) : null}
        {addressStats && addressStats.minerCount === 0n ? (
          <Text fontSize="sm" color="fg.muted">
            No miners stored for {addressStats.btcAddress}.
          </Text>
        ) : null}
        {addressStats && addressStats.minerCount > 0n ? (
          <Flex direction="column" gap="4">
            <Grid templateColumns={{ base: "1fr", sm: "repeat(3, 1fr)" }} gap="4">
              <Stat
                label="Workers"
                value={formatCount(addressStats.minerCount)}
                detail={`${formatCount(addressStats.activeMinerCount)} live`}
              />
              <Stat
                label="Address hashrate"
                value={formatRate(addressStats.totalHashrateHs)}
                detail="Live workers only"
              />
              <Stat
                label="Best difficulty"
                value={formatDifficulty(addressStats.bestDifficulty)}
                detail="Highest share seen for this address"
              />
            </Grid>
            <HashrateChart
              points={historyRange === range ? addressSeries : []}
              label={addressStats.btcAddress}
              loading={historyRange !== range}
            />
            <Grid gap="4">
              {addressMiners.map((miner) => (
                <MinerCard
                  key={minerKey(miner)}
                  miner={miner}
                  points={
                    historyRange === range ? (histories.get(minerKey(miner)) ?? []) : []
                  }
                  loading={historyRange !== range}
                />
              ))}
            </Grid>
          </Flex>
        ) : null}
      </Flex>
    </Flex>
  );
}

function MinerCard({
  miner,
  points,
  loading,
}: {
  miner: Miner;
  points: ChartPoint[];
  loading: boolean;
}) {
  const status = miner.paused ? "Paused" : miner.active ? "Live" : "Quiet";
  return (
    <Grid
      as="article"
      templateColumns={{ base: "1fr", lg: "220px 1fr" }}
      gap="4"
      borderWidth="1px"
      borderColor="border"
      bg="bg.panel"
      rounded="2xl"
      p="5"
    >
      <Box>
        <Flex align="center" justify="space-between" gap="3">
          <Heading as="h3" size="sm">{miner.name}</Heading>
          <Text fontSize="xs" letterSpacing="wide" textTransform="uppercase" color="gold.500">
            {status}
          </Text>
        </Flex>
        <Text mt="3" fontFamily="mono" fontSize="2xl">
          {formatRate(miner.hashrateHs)}
        </Text>
        <Flex as="dl" direction="column" gap="1" mt="4" fontSize="sm" color="fg.muted">
          <Flex justify="space-between" gap="4">
            <Text as="dt">Best difficulty</Text>
            <Text as="dd" fontFamily="mono" color="fg">
              {formatDifficulty(miner.bestDifficulty)}
            </Text>
          </Flex>
          <Flex justify="space-between" gap="4">
            <Text as="dt">Last seen</Text>
            <Text as="dd">{formatAgo(miner.lastSeen)}</Text>
          </Flex>
          {miner.userAgent ? (
            <Flex justify="space-between" gap="4">
              <Text as="dt">Agent</Text>
              <Text as="dd" truncate>
                {miner.userAgent}
              </Text>
            </Flex>
          ) : null}
        </Flex>
      </Box>
      <HashrateChart points={downsample(points, 120)} label={miner.name} loading={loading} />
    </Grid>
  );
}

function Stat({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Box as="article" borderWidth="1px" borderColor="border" bg="bg.panel" rounded="2xl" px="5" py="6">
      <Text fontSize="sm" color="fg.muted">
        {label}
      </Text>
      <Text mt="3" fontFamily="mono" fontSize="3xl" lineHeight="1.1" wordBreak="break-all">
        {value}
      </Text>
      <Text mt="3" fontSize="sm" lineHeight="1.6" color="fg.muted" wordBreak="break-all">
        {detail}
      </Text>
    </Box>
  );
}

function rangeMs(range: RangeId): number {
  return RANGES.find((item) => item.id === range)?.ms ?? RANGES[1].ms;
}
