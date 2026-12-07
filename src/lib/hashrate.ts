import type { HashratePoint } from "@/lib/canister";

const TH = 1_000_000_000_000n;
const PH = 1_000_000_000_000_000n;
const EH = 1_000_000_000_000_000_000n;

export type RateUnit = "TH/s" | "PH/s" | "EH/s";

const RATE_SCALES: { scale: bigint; unit: RateUnit }[] = [
  { scale: EH, unit: "EH/s" },
  { scale: PH, unit: "PH/s" },
  { scale: TH, unit: "TH/s" },
];

export function formatRateParts(
  hashrateHs: bigint,
  locale?: string,
): { value: string; unit: RateUnit } {
  const picked = pickScale(hashrateHs, RATE_SCALES);
  const parts = splitHundredths(picked.hundredths);
  return {
    value: `${parts.whole.toLocaleString(locale)}.${parts.fraction}`,
    unit: picked.unit,
  };
}

export function formatRate(hashrateHs: bigint): string {
  const { value, unit } = formatRateParts(hashrateHs);
  return `${value} ${unit}`;
}

export function chartUnit(maxHashrateHs: bigint): RateUnit {
  return formatRateParts(maxHashrateHs).unit;
}

export function toChartValue(hashrateHs: bigint, unit: RateUnit): number {
  const scale = RATE_SCALES.find((item) => item.unit === unit)?.scale ?? TH;
  const milli = hashrateHs / (scale / 1000n);
  return Number(milli) / 1000;
}

export function formatCount(value: bigint): string {
  return value.toLocaleString();
}

const DIFFICULTY_UNITS = [
  { scale: 1_000_000_000_000_000_000n, suffix: "E" },
  { scale: 1_000_000_000_000_000n, suffix: "P" },
  { scale: 1_000_000_000_000n, suffix: "T" },
  { scale: 1_000_000_000n, suffix: "G" },
  { scale: 1_000_000n, suffix: "M" },
  { scale: 1_000n, suffix: "K" },
] as const;

export function formatDifficulty(value: bigint, locale?: string): string {
  const picked = pickScale(value, DIFFICULTY_UNITS);
  if (picked.hundredths < 100n) return value.toLocaleString(locale);
  const parts = splitHundredths(picked.hundredths);
  return `${parts.whole.toLocaleString(locale)}.${parts.fraction}${picked.suffix}`;
}

export function formatWhen(ns: bigint): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(Number(ns / 1_000_000n));
}

export function formatClock(ms: number): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(ms);
}

export function formatAgo(ns: bigint): string {
  const minutes = Math.round((Date.now() - Number(ns / 1_000_000n)) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.max(1, Math.floor(hours / 24))}d ago`;
}

function pickScale<T extends { scale: bigint }>(
  value: bigint,
  units: readonly T[],
): T & { hundredths: bigint } {
  let chosen = units[units.length - 1];
  let hundredths = roundDiv(value * 100n, chosen.scale);
  for (const unit of units) {
    const rounded = roundDiv(value * 100n, unit.scale);
    if (rounded >= 100n) {
      chosen = unit;
      hundredths = rounded;
      break;
    }
  }
  return { ...chosen, hundredths };
}

function splitHundredths(hundredths: bigint): { whole: bigint; fraction: string } {
  return {
    whole: hundredths / 100n,
    fraction: (hundredths % 100n).toString().padStart(2, "0"),
  };
}

function roundDiv(numerator: bigint, denominator: bigint): bigint {
  return (numerator + denominator / 2n) / denominator;
}

export type ChartPoint = {
  at: number;
  hashrateHs: bigint;
};

const MINUTE_NS = 60_000_000_000n;

export function sumHistories(histories: HashratePoint[][]): ChartPoint[] {
  const buckets = new Map<bigint, bigint>();
  for (const points of histories) {
    for (const point of points) {
      const bucket = (point.at / MINUTE_NS) * MINUTE_NS;
      buckets.set(bucket, (buckets.get(bucket) ?? 0n) + point.hashrateHs);
    }
  }
  return [...buckets.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
    .map(([at, hashrateHs]) => ({
      at: Number(at / 1_000_000n),
      hashrateHs,
    }));
}

export function downsample(points: ChartPoint[], maxPoints: number): ChartPoint[] {
  if (points.length <= maxPoints) return points;
  const size = Math.ceil(points.length / maxPoints);
  const sampled: ChartPoint[] = [];
  for (let index = 0; index < points.length; index += size) {
    const slice = points.slice(index, index + size);
    const total = slice.reduce((sum, point) => sum + point.hashrateHs, 0n);
    sampled.push({
      at: slice[slice.length - 1].at,
      hashrateHs: total / BigInt(slice.length),
    });
  }
  return sampled;
}
