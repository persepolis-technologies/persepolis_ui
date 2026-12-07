import { fetchAddress, fetchPoolShare, type AddressSnapshot, type PoolSnapshot } from "@/lib/canister";
import { formatDifficulty, formatRateParts } from "@/lib/hashrate";

const LOCALE = "en-US";
const SOCIAL_TIMEOUT_MS = 4_000;
const FALLBACK_DESCRIPTION = "See your Public Pool miners from anywhere.";

export type SocialStat = {
  value: string;
  label: string;
};

export type SocialFigures = {
  eyebrow: string;
  address: string | null;
  value: string;
  unit: string;
  caption: string;
  stats: SocialStat[];
  title: string;
  description: string;
};

export function decodeAddress(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function loadPoolFigures(): Promise<SocialFigures> {
  try {
    const share = await withTimeout(fetchPoolShare(), SOCIAL_TIMEOUT_MS);
    return poolFigures(share.pool, share.bestDifficulty);
  } catch {
    return unavailablePool();
  }
}

export async function loadAddressFigures(raw: string): Promise<SocialFigures> {
  const address = raw.trim();
  if (!address || address.length > 128) return unavailableAddress(address || "Unknown address");
  try {
    return addressFigures(await withTimeout(fetchAddress(address), SOCIAL_TIMEOUT_MS));
  } catch {
    return unavailableAddress(address);
  }
}

export function socialMetadata(figures: SocialFigures, path: string) {
  return {
    title: { absolute: figures.title },
    description: figures.description,
    openGraph: {
      title: figures.title,
      description: figures.description,
      url: path,
    },
    twitter: {
      card: "summary_large_image" as const,
      title: figures.title,
      description: figures.description,
    },
  };
}

function poolFigures(pool: PoolSnapshot, bestDifficulty: bigint): SocialFigures {
  const rate = formatRateParts(pool.totalHashrateHs, LOCALE);
  const miners = countLabel(pool.activeMinerCount, "miner", "miners");
  const addresses = countLabel(pool.addressCount, "address", "addresses");
  const best = bestDifficulty > 0n ? formatDifficulty(bestDifficulty, LOCALE) : null;
  const stats: SocialStat[] = [
    { value: formatCount(pool.activeMinerCount), label: noun(pool.activeMinerCount, "Miner hashing", "Miners hashing") },
    { value: formatCount(pool.addressCount), label: noun(pool.addressCount, "Address", "Addresses") },
  ];
  if (best) stats.push({ value: best, label: "Best difficulty" });
  return {
    eyebrow: "Public Pool",
    address: null,
    value: rate.value,
    unit: rate.unit,
    caption: "Total hashrate",
    stats,
    title: `${rate.value} ${rate.unit} · Persepolis`,
    description: `${miners} hashing across ${addresses}${best ? ` · best ${best}` : ""}.`,
  };
}

function addressFigures(stats: AddressSnapshot): SocialFigures {
  const rate = formatRateParts(stats.totalHashrateHs, LOCALE);
  const miners = countLabel(stats.activeMinerCount, "miner", "miners");
  const best = stats.bestDifficulty > 0n ? formatDifficulty(stats.bestDifficulty, LOCALE) : null;
  const statsRow: SocialStat[] = [
    {
      value: formatCount(stats.activeMinerCount),
      label: noun(stats.activeMinerCount, "Miner hashing", "Miners hashing"),
    },
  ];
  if (best) statsRow.push({ value: best, label: "Best difficulty" });
  const description =
    stats.activeMinerCount === 0n
      ? "No miners hashing right now."
      : `${rate.value} ${rate.unit} · ${miners} hashing${best ? ` · best ${best}` : ""}.`;
  return {
    eyebrow: "Bitcoin address",
    address: stats.btcAddress,
    value: rate.value,
    unit: rate.unit,
    caption: "Hashrate",
    stats: statsRow,
    title: `${rate.value} ${rate.unit} · ${stats.btcAddress}`,
    description,
  };
}

function unavailablePool(): SocialFigures {
  return {
    eyebrow: "Public Pool",
    address: null,
    value: "—",
    unit: "",
    caption: "Total hashrate",
    stats: [],
    title: "Persepolis",
    description: FALLBACK_DESCRIPTION,
  };
}

function unavailableAddress(address: string): SocialFigures {
  return {
    eyebrow: "Bitcoin address",
    address,
    value: "—",
    unit: "",
    caption: "Hashrate",
    stats: [],
    title: `${address} · Persepolis`,
    description: FALLBACK_DESCRIPTION,
  };
}

function formatCount(value: bigint): string {
  return value.toLocaleString(LOCALE);
}

function countLabel(value: bigint, singular: string, plural: string): string {
  return `${formatCount(value)} ${noun(value, singular, plural)}`;
}

function noun(value: bigint, singular: string, plural: string): string {
  return value === 1n ? singular : plural;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}
