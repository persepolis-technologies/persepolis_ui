import { Box } from "@chakra-ui/react";

export function StatusDot({ live }: { live: boolean }) {
  return (
    <Box
      as="span"
      aria-hidden="true"
      display="inline-block"
      boxSize="7px"
      rounded="full"
      bg={live ? "#3c7a4a" : "#b42318"}
      flexShrink="0"
    />
  );
}
