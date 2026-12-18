"use client";

import { useEffect, useState, type FormEvent } from "react";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Box, Flex, Input, Spinner, VisuallyHidden } from "@chakra-ui/react";

function addressPath(address: string): string {
  return `/address/${encodeURIComponent(address)}`;
}

function isCurrentAddress(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  try {
    return decodeURIComponent(pathname) === decodeURIComponent(href);
  } catch {
    return false;
  }
}

export function SearchForm({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(initial);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setPending(false);
  }, [pathname]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const address = query.trim();
    if (!address || pending) return;
    const href = addressPath(address);
    // Already on this address. push is a no-op, so the spinner would never clear.
    if (isCurrentAddress(pathname, href)) return;
    setPending(true);
    router.push(href);
  }

  return (
    <Flex
      as="form"
      onSubmit={onSubmit}
      mt="6"
      position="relative"
      align="center"
    >
      <VisuallyHidden>
        <label htmlFor="btc-address">Bitcoin address</label>
      </VisuallyHidden>
      <Box
        position="absolute"
        left="3"
        zIndex="1"
        display="inline-flex"
        color="fg.muted"
        pointerEvents="none"
        aria-hidden="true"
      >
        {pending ? <Spinner size="xs" color="fg.muted" /> : <SearchIcon />}
      </Box>
      <Input
        id="btc-address"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Bitcoin address (e.g. bc1q7j7…)"
        maxLength={128}
        autoComplete="off"
        spellCheck={false}
        disabled={pending}
        w="full"
        h="10"
        pl="9"
        pr="4"
        borderWidth="1px"
        borderColor="border"
        bg="white"
        color="fg"
        fontFamily="mono"
        fontSize="sm"
        rounded="lg"
        _placeholder={{ color: "fg.muted" }}
        _focus={{ outline: "none", boxShadow: "none", borderColor: "accent" }}
        _disabled={{ opacity: 0.7, cursor: "default" }}
      />
      <VisuallyHidden>
        <button type="submit" disabled={pending}>
          Search
        </button>
      </VisuallyHidden>
    </Flex>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M16 16.5 20.5 21" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function addressHref(btcAddress: string): string {
  return addressPath(btcAddress);
}

export function AddressLink({ address }: { address: string }) {
  return (
    <Box
      asChild
      display="block"
      maxW="100%"
      color="fg"
      fontFamily="mono"
      fontSize="sm"
      lineClamp={1}
      title={address}
      _hover={{ color: "accent" }}
    >
      <NextLink href={addressHref(address)}>{address}</NextLink>
    </Box>
  );
}
