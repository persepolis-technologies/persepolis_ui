"use client";

import { Box, Flex, Text } from "@chakra-ui/react";
import { AddressLink } from "@/components/search-form";
import type { FoundBlock } from "@/lib/canister";
import { formatAgo } from "@/lib/hashrate";

export function BlocksPanel({
  blocks,
  showAddress = false,
}: {
  blocks: FoundBlock[];
  showAddress?: boolean;
}) {
  if (blocks.length === 0) return null;
  const title = blocks.length === 1 ? "Bitcoin block found" : "Bitcoin blocks found";

  return (
    <Box mt="8">
      <Text fontFamily="heading" fontSize="xl" color="accent">
        {title}
      </Text>
      <Box as="ul" m="0" mt="3" p="0" css={{ listStyle: "none" }}>
        {blocks.map((block) => (
          <Flex
            as="li"
            key={block.height.toString()}
            align={{ base: "flex-start", sm: "baseline" }}
            justify="space-between"
            direction={{ base: "column", sm: "row" }}
            gap="2"
            py="3"
            borderTopWidth="1px"
            borderColor="border"
          >
            <Box>
              <Text fontFamily="mono" fontSize="lg">
                #{block.height.toLocaleString()}
              </Text>
              <Text mt="1" fontSize="sm" color="fg.muted">
                {block.name}
              </Text>
              {showAddress ? (
                <Box mt="1">
                  <AddressLink address={block.btcAddress} />
                </Box>
              ) : null}
            </Box>
            <Text fontSize="sm" color="fg.muted" whiteSpace="nowrap">
              {formatAgo(block.foundAt)}
            </Text>
          </Flex>
        ))}
      </Box>
    </Box>
  );
}
