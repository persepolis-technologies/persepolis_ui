"use client";

import { useMemo, useState } from "react";
import { Box, Button, Flex, Skeleton, Text, chakra } from "@chakra-ui/react";
import {
  chartUnit,
  downsample,
  formatClock,
  formatRate,
  formatWhen,
  toChartValue,
  type ChartPoint,
  type RateUnit,
} from "@/lib/hashrate";

const WIDTH = 640;
const HEIGHT = 220;

const RANGES = [
  { id: "1d", label: "1 day", ms: 24 * 60 * 60 * 1000 },
  { id: "1w", label: "1 week", ms: 7 * 24 * 60 * 60 * 1000 },
  { id: "30d", label: "30 days", ms: 30 * 24 * 60 * 60 * 1000 },
] as const;

type RangeId = (typeof RANGES)[number]["id"];

export function HashrateChart({
  points,
  loading,
  compact = false,
}: {
  points: ChartPoint[];
  loading?: boolean;
  compact?: boolean;
}) {
  const [range, setRange] = useState<RangeId>("1d");
  const [hover, setHover] = useState<number | null>(null);
  const selected = RANGES.find((item) => item.id === range) ?? RANGES[0];
  const windowed = useMemo(() => {
    const since = Date.now() - selected.ms;
    return downsample(
      points.filter((point) => point.at >= since),
      240,
    );
  }, [points, selected.ms]);

  return (
    <Box
      px={{ base: "3", sm: "5" }}
      py={{ base: "4", sm: "5" }}
      bg="#f7f4ee"
      borderWidth="1px"
      borderColor="#e6dfd4"
      rounded="lg"
    >
      <Flex mb="4" align={{ base: "stretch", sm: "center" }} justify="space-between" direction={{ base: "column", sm: "row" }} gap="2">
        <Flex role="group" aria-label="Chart window" gap="2">
          {RANGES.map((item) => {
            const active = item.id === range;
            return (
              <Button
                key={item.id}
                type="button"
                size="xs"
                variant="outline"
                rounded="md"
                fontWeight="normal"
                onClick={() => {
                  setRange(item.id);
                  setHover(null);
                }}
                aria-pressed={active}
                borderColor={active ? "fg" : "border"}
                bg={active ? "fg" : "transparent"}
                color={active ? "bg" : "fg.muted"}
                _hover={{
                  bg: active ? "fg" : "transparent",
                  borderColor: "fg",
                  color: active ? "bg" : "fg",
                }}
              >
                {item.label}
              </Button>
            );
          })}
        </Flex>
        <Readout points={windowed} hover={hover} />
      </Flex>
      {loading ? (
        <Skeleton h="40" rounded="md" />
      ) : windowed.length === 0 ? (
        <Flex align="center" h="40">
          <Text fontSize="sm" color="fg.muted">
            No samples in this window.
          </Text>
        </Flex>
      ) : (
        <ChartPlot points={windowed} hover={hover} onHover={setHover} compact={compact} />
      )}
    </Box>
  );
}

function Readout({ points, hover }: { points: ChartPoint[]; hover: number | null }) {
  const point = hover !== null ? points[hover] : points[points.length - 1];
  if (!point) return null;
  return (
    <Text
      fontFamily="mono"
      fontSize="sm"
      color="fg.muted"
      textAlign={{ base: "left", sm: "right" }}
      whiteSpace="nowrap"
      css={{ fontVariantNumeric: "tabular-nums" }}
    >
      {formatWhen(BigInt(point.at) * 1_000_000n)}
      {" · "}
      {formatRate(point.hashrateHs)}
    </Text>
  );
}

function ChartPlot({
  points,
  hover,
  onHover,
  compact,
}: {
  points: ChartPoint[];
  hover: number | null;
  onHover: (index: number | null) => void;
  compact: boolean;
}) {
  const maxHs = points.reduce(
    (max, point) => (point.hashrateHs > max ? point.hashrateHs : max),
    0n,
  );
  const unit = chartUnit(maxHs);
  const values = points.map((point) => toChartValue(point.hashrateHs, unit));
  const maxValue = Math.max(...values, 0);
  const yMax = maxValue === 0 ? 1 : maxValue * 1.08;
  const start = points[0].at;
  const end = points[points.length - 1].at;
  const span = Math.max(end - start, 1);

  const axisText = { style: { fontSize: compact ? "8px" : "9px" } };
  const pad = { top: 10, right: compact ? 8 : 12, bottom: compact ? 18 : 22, left: compact ? 58 : 68 };
  const innerWidth = WIDTH - pad.left - pad.right;
  const innerHeight = HEIGHT - pad.top - pad.bottom;
  const coords = points.map((point, index) => {
    const x =
      pad.left +
      (points.length === 1 ? innerWidth / 2 : ((point.at - start) / span) * innerWidth);
    const y = pad.top + (1 - values[index] / yMax) * innerHeight;
    return { x, y };
  });
  const line = coords.map((point) => `${point.x},${point.y}`).join(" ");
  const active = hover !== null ? coords[hover] : null;

  function nearest(event: React.PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * WIDTH;
    let index = 0;
    let distance = Infinity;
    coords.forEach((point, candidate) => {
      const next = Math.abs(point.x - x);
      if (next < distance) {
        distance = next;
        index = candidate;
      }
    });
    onHover(index);
  }

  return (
    <chakra.svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={`Hashrate from ${formatWhen(BigInt(start) * 1_000_000n)} to ${formatWhen(BigInt(end) * 1_000_000n)}.`}
      w="full"
      h="auto"
      display="block"
      onPointerMove={nearest}
      onPointerLeave={() => onHover(null)}
      css={{ touchAction: "none" }}
    >
      {[0, 0.5, 1].map((step) => {
        const y = pad.top + (1 - step) * innerHeight;
        const value = yMax * step;
        return (
          <g key={step}>
            <line
              x1={pad.left}
              x2={WIDTH - pad.right}
              y1={y}
              y2={y}
              stroke="currentColor"
              strokeOpacity="0.12"
            />
            <text
              x={pad.left - 8}
              y={y + 3}
              textAnchor="end"
              fill="currentColor"
              opacity="0.55"
              {...axisText}
            >
              {formatAxis(value, unit)}
            </text>
          </g>
        );
      })}
      <chakra.g color="accent">
        <polyline
          points={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </chakra.g>
      {active ? (
        <g>
          <line
            x1={active.x}
            x2={active.x}
            y1={pad.top}
            y2={pad.top + innerHeight}
            stroke="currentColor"
            strokeOpacity="0.35"
          />
          <circle cx={active.x} cy={active.y} r="4" fill="#9a4e24" />
        </g>
      ) : null}
      <text x={pad.left} y={HEIGHT - 6} fill="currentColor" opacity="0.55" {...axisText}>
        {compact ? formatClock(start) : formatWhen(BigInt(start) * 1_000_000n)}
      </text>
      <text
        x={WIDTH - pad.right}
        y={HEIGHT - 6}
        textAnchor="end"
        fill="currentColor"
        opacity="0.55"
        {...axisText}
      >
        {compact ? formatClock(end) : formatWhen(BigInt(end) * 1_000_000n)}
      </text>
    </chakra.svg>
  );
}

function formatAxis(value: number, unit: RateUnit): string {
  const digits = value >= 100 ? 0 : 2;
  return `${value.toFixed(digits)} ${unit}`;
}
