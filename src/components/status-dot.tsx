import { Box } from "@chakra-ui/react";

export function StatusDot({ live, pending = false }: { live: boolean; pending?: boolean }) {
  const tone = pending ? "pending" : live ? "live" : "idle";
  return (
    <Box
      as="span"
      aria-hidden="true"
      display="inline-block"
      boxSize="7px"
      rounded="full"
      bg={tone === "pending" ? "#e08a1e" : tone === "live" ? "#2ee56a" : "#ff4b3a"}
      flexShrink="0"
      className={tone === "live" ? "status-live" : tone === "pending" ? "status-pending" : undefined}
    />
  );
}
