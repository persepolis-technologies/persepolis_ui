import type { HashratePoint } from "@/lib/canister";

const TH = 1_000_000_000_000n;
const PH = 1_000_000_000_000_000n;

export type RateUnit = "TH/s" | "PH/s";

export function formatRate(hashrateHs: bigint): string {
  if (hashrateHs >= PH) {
    return `${formatScaled(hashrateHs, PH)} PH/s`;
  }
  return `${formatScaled(hashrateHs, TH)} TH/s`;
}

export function chartUnit(maxHashrateHs: bigint): RateUnit {
  return maxHashrateHs >= PH ? "PH/s" : "TH/s";
}

export function toChartValue(hashrateHs: bigint, unit: RateUnit): number {
  const scale = unit === "PH/s" ? PH : TH;
  const whole = hashrateHs / (scale / 1000n);
  return Number(whole) / 1000;
}

function formatScaled(hashrateHs: bigint, scale: bigint): string {
  const milli = hashrateHs / (scale / 1000n);
  return (Number(milli) / 1000).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatCount(value: bigint): string {
  return value.toLocaleString();
}

const DIFFICULTY_UNITS = [
  { scale: 1_000_000_000_000_000n, suffix: "P" },
  { scale: 1_000_000_000_000n, suffix: "T" },
  { scale: 1_000_000_000n, suffix: "G" },
  { scale: 1_000_000n, suffix: "M" },
  { scale: 1_000n, suffix: "K" },
] as const;

export function formatDifficulty(value: bigint): string {
  for (const unit of DIFFICULTY_UNITS) {
    if (value < unit.scale) continue;
    const hundredths = (value * 100n) / unit.scale;
    const whole = hundredths / 100n;
    const fraction = (hundredths % 100n).toString().padStart(2, "0");
    return `${whole.toLocaleString()}.${fraction}${unit.suffix}`;
  }
  return value.toLocaleString();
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
  if (hours < 48) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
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
