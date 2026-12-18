"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Spinner, Text, chakra } from "@chakra-ui/react";
import { useAuth } from "@/lib/auth";

export function LoginPair() {
  const { ready, principal, login, logout } = useAuth();
  const [copied, setCopied] = useState(false);
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function copy() {
    if (!principal) return;
    try {
      await navigator.clipboard.writeText(principal);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  if (!ready) return null;

  if (!principal) {
    return (
      <chakra.button
        type="button"
        disabled={pending}
        aria-busy={pending}
        onClick={() => {
          if (pending) return;
          setPending(true);
          void login()
            .catch((caught) => {
              // Closing the id.ai window cancels the channel. The button stays ready to try again.
              if (!isCancelledLogin(caught)) console.error(caught);
            })
            .finally(() => setPending(false));
        }}
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
        gap="2.5"
        minW="10.5rem"
        h="10"
        px="4"
        py="0"
        borderWidth="1px"
        borderColor="#e6dfd4"
        bg="#f7f4ee"
        color="fg"
        rounded="lg"
        appearance="none"
        fontSize="md"
        lineHeight="1"
        cursor="pointer"
        _hover={{ bg: pending ? "#f7f4ee" : "#efeae2" }}
        _disabled={{ cursor: "default", opacity: 0.62, color: "fg.muted" }}
      >
        {pending ? (
          <Spinner size="sm" color="fg.muted" />
        ) : (
          <img src="/ii-logo.svg" alt="" width={18} height={18} style={{ display: "block", flexShrink: 0 }} />
        )}
        {pending ? "Logging in…" : "Log in to pair"}
      </chakra.button>
    );
  }

  const snippet = snippetPrincipal(principal);

  return (
    <Box ref={menuRef} position="relative">
      <chakra.button
        type="button"
        aria-label={`Account menu, ${snippet}`}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        display="inline-flex"
        alignItems="center"
        gap="2"
        maxW="100%"
        h="10"
        px={{ base: "2.5", sm: "3" }}
        py="0"
        borderWidth="1px"
        borderColor="#e6dfd4"
        bg="#f7f4ee"
        color="fg"
        rounded="lg"
        appearance="none"
        cursor="pointer"
        _hover={{ bg: "#efeae2" }}
      >
        <ProfileIcon />
        <Box as="span" fontFamily="mono" fontSize="sm" lineHeight="1" whiteSpace="nowrap">
          {snippet}
        </Box>
      </chakra.button>
      {open ? (
        <Box
          role="menu"
          position="absolute"
          top="calc(100% + 0.5rem)"
          right="0"
          zIndex="20"
          w="20rem"
          maxW="calc(100vw - 2rem)"
          p="3"
          borderWidth="1px"
          borderColor="#e6dfd4"
          bg="#f7f4ee"
          rounded="lg"
        >
          <Text fontSize="xs" color="fg.muted">
            Your User ID
          </Text>
          <chakra.button
            type="button"
            role="menuitem"
            aria-label={copied ? "User ID copied" : "Copy User ID"}
            onClick={() => void copy()}
            position="relative"
            display="block"
            w="full"
            mt="1.5"
            px="2.5"
            pt="2"
            pb="7"
            borderWidth="1px"
            borderColor="#e6dfd4"
            bg="bg"
            color="fg"
            rounded="md"
            textAlign="left"
            cursor="pointer"
            _hover={{ bg: "#efeae2" }}
          >
            <Box as="code" display="block" fontFamily="mono" fontSize="sm" lineHeight="1.5" title={principal} wordBreak="break-all">
              {principal}
            </Box>
            <Box
              position="absolute"
              right="2"
              bottom="1.5"
              display="inline-flex"
              alignItems="center"
              gap="1"
              color="fg.muted"
              fontSize="xs"
            >
              {copied ? "Copied" : null}
              <CopyIcon />
            </Box>
          </chakra.button>
          <Text mt="2" fontSize="xs" color="fg.muted">
            Pair this login with the Persepolis app on your Umbrel to use controls.
          </Text>
          <chakra.button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              void logout();
            }}
            mt="3"
            w="full"
            display="inline-flex"
            alignItems="center"
            justifyContent="center"
            gap="2"
            py="2"
            borderWidth="1px"
            borderColor="#e4c4bc"
            bg="#f8ece8"
            color="#9b2c2c"
            rounded="lg"
            appearance="none"
            fontSize="sm"
            cursor="pointer"
            _hover={{ bg: "#f3e0db" }}
          >
            <LogoutIcon />
            Log out
          </chakra.button>
        </Box>
      ) : null}
    </Box>
  );
}

function snippetPrincipal(principal: string): string {
  if (principal.length <= 11) return principal;
  return `${principal.slice(0, 5)}...${principal.slice(-3)}`;
}

function isCancelledLogin(caught: unknown): boolean {
  const message = caught instanceof Error ? caught.message : String(caught);
  return /channel was closed|signer window could not be opened/i.test(message);
}

function ProfileIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="5.25" r="2.35" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M3.4 13.1c.55-2.15 2.3-3.35 4.6-3.35s4.05 1.2 4.6 3.35"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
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

function LogoutIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M6.5 3.25H4.4A1.4 1.4 0 0 0 3 4.65v6.7A1.4 1.4 0 0 0 4.4 12.75H6.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d="M7 8h6.2M10.7 5.6 13.2 8l-2.5 2.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
