import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import { Dashboard } from "@/components/dashboard";

export default function Home() {
  return (
    <Flex direction="column" flex="1">
      <Box as="header" borderBottomWidth="1px" borderColor="border">
        <Flex
          mx="auto"
          w="full"
          maxW="5xl"
          align="center"
          justify="space-between"
          px="6"
          py="5"
        >
          <Text
            fontSize="sm"
            fontWeight="medium"
            letterSpacing="0.18em"
            textTransform="uppercase"
            color="gold.500"
          >
            Persepolis
          </Text>
          <Text fontFamily="mono" fontSize="xs" color="fg.muted">
            Home miners
          </Text>
        </Flex>
      </Box>
      <Flex
        as="main"
        direction="column"
        gap="10"
        mx="auto"
        w="full"
        maxW="5xl"
        flex="1"
        px="6"
        py="14"
      >
        <Box maxW="2xl">
          <Heading as="h1" size="3xl" letterSpacing="tight">
            Pool reports, kept for 30 days.
          </Heading>
          <Text mt="4" fontSize="lg" lineHeight="1.7" color="fg.muted">
            Workers push about once a minute. The chart is the pool total in
            terahash or petahash. Search a Bitcoin address to see that
            address&apos;s miners.
          </Text>
        </Box>
        <Dashboard />
      </Flex>
    </Flex>
  );
}
