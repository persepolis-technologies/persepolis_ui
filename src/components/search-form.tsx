"use client";

import { useEffect, useState, type FormEvent } from "react";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Box, Flex, Input, Spinner, VisuallyHidden, chakra } from "@chakra-ui/react";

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
      h="12"
      align="stretch"
      overflow="hidden"
      borderWidth="1px"
      borderColor="border"
      bg="white"
      rounded="lg"
      _focusWithin={{ borderColor: "accent" }}
    >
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
        h="full"
        borderWidth="0"
        bg="transparent"
        px="4"
        fontFamily="mono"
        fontSize="sm"
        rounded="none"
        _focus={{ outline: "none", boxShadow: "none" }}
      />
      <chakra.button
        type="submit"
        aria-label="Search"
        disabled={pending}
        flexShrink="0"
        w="12"
        h="full"
        display="flex"
        alignItems="center"
        justifyContent="center"
        bg="fg"
        color="bg"
        cursor="pointer"
        _hover={{ opacity: 0.9 }}
        _disabled={{ cursor: "default", opacity: 0.7 }}
      >
        {pending ? <Spinner size="sm" color="bg" /> : <SearchIcon />}
      </chakra.button>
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
