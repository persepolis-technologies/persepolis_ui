import { Box, Flex, Skeleton, Text, chakra } from "@chakra-ui/react";
import { chartUnit, formatRate, formatWhen, toChartValue, type ChartPoint } from "@/lib/hashrate";

const WIDTH = 640;
const HEIGHT = 220;

export function HashrateChart({
  points,
  label,
  loading,
}: {
  points: ChartPoint[];
  label: string;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <Flex
        direction="column"
        h="56"
        borderWidth="1px"
        borderColor="border"
        bg="white"
        rounded="lg"
        p="4"
      >
        <Text fontSize="sm" color="fg.muted">
          {label}
        </Text>
        <Skeleton flex="1" mt="4" rounded="md" />
      </Flex>
    );
  }
  if (points.length === 0) {
    return <ChartFrame label={label}>No samples in this window.</ChartFrame>;
  }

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

  const pad = { top: 16, right: 16, bottom: 32, left: 58 };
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
  const area = `${pad.left + (points.length === 1 ? innerWidth / 2 : 0)},${pad.top + innerHeight} ${line} ${coords[coords.length - 1].x},${pad.top + innerHeight}`;
  const latest = points[points.length - 1];

  return (
    <Box as="figure" borderWidth="1px" borderColor="border" bg="white" rounded="lg" p="4">
      <Flex as="figcaption" mb="3" align="baseline" justify="space-between" gap="4">
        <Text fontSize="sm" color="fg.muted">
          {label}
        </Text>
        <Text fontFamily="mono" fontSize="sm">
          {formatRate(latest.hashrateHs)}
        </Text>
      </Flex>
      <chakra.svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${label}. Latest ${formatRate(latest.hashrateHs)}.`}
        w="full"
        h="auto"
        display="block"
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
                y={y + 4}
                textAnchor="end"
                fill="currentColor"
                opacity="0.55"
                fontSize="11"
              >
                {value.toFixed(value >= 100 ? 0 : 2)}
              </text>
            </g>
          );
        })}
        <text x={pad.left} y={14} fill="currentColor" opacity="0.55" fontSize="11">
          {unit}
        </text>
        <chakra.g color="accent">
          <polygon points={area} fill="currentColor" opacity="0.16" />
          <polyline
            points={line}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </chakra.g>
        <text x={pad.left} y={HEIGHT - 8} fill="currentColor" opacity="0.55" fontSize="11">
          {formatWhen(BigInt(start) * 1_000_000n)}
        </text>
        <text
          x={WIDTH - pad.right}
          y={HEIGHT - 8}
          textAnchor="end"
          fill="currentColor"
          opacity="0.55"
          fontSize="11"
        >
          {formatWhen(BigInt(end) * 1_000_000n)}
        </text>
      </chakra.svg>
    </Box>
  );
}

function ChartFrame({
  label,
  children,
}: {
  label: string;
  children: string;
}) {
  return (
    <Flex
      direction="column"
      justify="space-between"
      h="56"
      borderWidth="1px"
      borderColor="border"
      bg="white"
      rounded="lg"
      p="4"
    >
      <Text fontSize="sm" color="fg.muted">
        {label}
      </Text>
      <Text fontSize="sm" color="fg.muted">
        {children}
      </Text>
    </Flex>
  );
}
