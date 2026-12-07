import { Box, Skeleton, Text } from "@chakra-ui/react";

export function Stat({
  label,
  value,
  loading,
  accent = false,
}: {
  label: string;
  value: string;
  loading?: boolean;
  accent?: boolean;
}) {
  return (
    <Box borderTopWidth="1px" borderColor="border" pt="3">
      <Text fontSize="sm" color="fg.muted">
        {label}
      </Text>
      {loading ? (
        <Skeleton mt="2" h="8" w="24" rounded="md" />
      ) : (
        <Text mt="2" fontFamily="mono" fontSize="2xl" color={accent ? "accent" : undefined}>
          {value}
        </Text>
      )}
    </Box>
  );
}
