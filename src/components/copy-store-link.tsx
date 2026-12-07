"use client";

import { useState } from "react";
import { Box, Flex, chakra } from "@chakra-ui/react";

const STORE = "https://github.com/persepolis-technologies/persepolis-app-store";

export function CopyStoreLink() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(STORE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Flex
      mt="4"
      align="center"
      gap="3"
      px="3"
      py="2"
      bg="#f7f4ee"
      color="fg"
      borderWidth="1px"
      borderColor="#e6dfd4"
      rounded="md"
      fontFamily="mono"
      fontSize="sm"
    >
      <Box as="code" flex="1" minW="0" overflow="auto" whiteSpace="nowrap" lineHeight="1.5" px="1">
        {STORE}
      </Box>
      <chakra.button
        type="button"
        onClick={() => void copy()}
        flexShrink="0"
        px="2.5"
        py="1"
        borderWidth="1px"
        borderColor="#ddd4c6"
        bg="transparent"
        color="fg"
        rounded="sm"
        fontFamily="body"
        fontSize="xs"
        lineHeight="1.4"
        cursor="pointer"
        _hover={{ bg: "#efeae2" }}
      >
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </chakra.button>
    </Flex>
  );
}
