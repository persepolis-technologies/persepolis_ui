"use client";

import { useState, type FormEvent } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { Box, Button, Flex, Input, VisuallyHidden } from "@chakra-ui/react";

export function SearchForm({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initial);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const address = query.trim();
    if (!address) return;
    router.push(`/address/${encodeURIComponent(address)}`);
  }

  return (
    <Flex as="form" onSubmit={onSubmit} direction={{ base: "column", sm: "row" }} gap="3" mt="6">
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
        h="12"
        borderColor="border"
        bg="white"
        px="4"
        fontFamily="mono"
        fontSize="sm"
        _focus={{ borderColor: "accent", outline: "none" }}
      />
      <Button
        type="submit"
        h="12"
        px="6"
        bg="fg"
        color="bg"
        fontWeight="medium"
        _hover={{ bg: "fg", opacity: 0.9 }}
      >
        Search
      </Button>
    </Flex>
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
