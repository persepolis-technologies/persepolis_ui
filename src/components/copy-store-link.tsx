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
      w="full"
      minW="0"
      maxW="100%"
      h="10"
      align="center"
      gap="3"
      px="3"
      py="0"
      bg="white"
      color="fg"
      borderWidth="1px"
      borderColor="#e6dfd4"
      rounded="lg"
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
        borderColor="#e6dfd4"
        bg="#f7f4ee"
        color="fg"
        rounded="lg"
        appearance="none"
        fontFamily="body"
        fontSize="xs"
        lineHeight="1.4"
        display="inline-flex"
        alignItems="center"
        gap="1.5"
        cursor="pointer"
        _hover={{ bg: "#efeae2" }}
      >
        <CopyIcon />
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </chakra.button>
    </Flex>
  );
}

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="5.25" y="5.25" width="7.5" height="7.5" rx="1.4" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M10.5 5.25V4.1A1.35 1.35 0 0 0 9.15 2.75H4.1A1.35 1.35 0 0 0 2.75 4.1v5.05A1.35 1.35 0 0 0 4.1 10.5h1.15"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
