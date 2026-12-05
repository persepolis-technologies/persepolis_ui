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
      className={live ? "status-live" : undefined}
    />
  );
}
