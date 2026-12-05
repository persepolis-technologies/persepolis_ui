import { Box } from "@chakra-ui/react";

export function StatusDot({ live }: { live: boolean }) {
  return (
    <Box
      as="span"
      aria-hidden="true"
      display="inline-block"
      boxSize="7px"
      rounded="full"
      bg={live ? "#2ee56a" : "#ff4b3a"}
      flexShrink="0"
      css={
        live
          ? {
              animation: "status-pulse 1.6s ease-in-out infinite",
              "@media (prefers-reduced-motion: reduce)": { animation: "none" },
            }
          : undefined
      }
    />
  );
}
