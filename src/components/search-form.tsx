"use client";

import { useState, type FormEvent } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { Box, Flex, IconButton, Input, VisuallyHidden } from "@chakra-ui/react";

export function SearchForm({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initial);
  const [pending, setPending] = useState(false);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const address = query.trim();
    if (!address || pending) return;
    setPending(true);
    router.push(`/address/${encodeURIComponent(address)}`);
  }

  return (
    <Flex as="form" onSubmit={onSubmit} gap="3" mt="6">
      <VisuallyHidden>
        <label htmlFor="btc-address">Bitcoin address</label>
      </VisuallyHidden>
      <Input
        id="btc-address"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Bitcoin address"
        maxLength={128}
        autoComplete="off"
        spellCheck={false}
        flex="1"
        minW="0"
        h="12"
        rounded="lg"
        borderColor="border"
        bg="white"
        px="4"
        fontFamily="mono"
        fontSize="sm"
        _focus={{ borderColor: "accent", outline: "none" }}
      />
      <IconButton
        type="submit"
        aria-label="Search"
        loading={pending}
        flexShrink="0"
        h="12"
        minW="12"
        rounded="lg"
        bg="fg"
        color="bg"
        _hover={{ bg: "fg", opacity: 0.9 }}
      >
        <SearchIcon />
      </IconButton>
    </Flex>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" />
      <path d="M16 16.5 20.5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function addressHref(btcAddress: string): string {
  return `/address/${encodeURIComponent(btcAddress)}`;
}

export function AddressLink({ address }: { address: string }) {
  return (
    <Box
      asChild
      display="inline"
      color="fg"
      fontFamily="mono"
      fontSize="sm"
      wordBreak="break-all"
      _hover={{ color: "accent" }}
    >
      <NextLink href={addressHref(address)}>{address}</NextLink>
    </Box>
  );
}
