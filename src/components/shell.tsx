import NextLink from "next/link";
import { Box, Flex } from "@chakra-ui/react";

const X_URL = "https://x.com/DaddyZoolander";
const GITHUB_URL = "https://github.com/persepolis-technologies";

export function Shell({
  children,
  footerBelowFold = false,
}: {
  children: React.ReactNode;
  footerBelowFold?: boolean;
}) {
  return (
    <Box display="flex" flexDirection="column" flex="1">
      <Box
        display="flex"
        flexDirection="column"
        flex={footerBelowFold ? undefined : "1"}
        minH={footerBelowFold ? "100dvh" : undefined}
      >
        <Box as="header" borderBottomWidth="1px" borderColor="border">
          <Box mx="auto" w="full" maxW="6xl" px="6" py="5">
            <Wordmark size="header" />
          </Box>
        </Box>
        <Box as="main" display="flex" flexDirection="column" flex="1" mx="auto" w="full" maxW="6xl" px="6" py="10">
          {children}
        </Box>
      </Box>
      <Box as="footer" borderTopWidth="1px" borderColor="border">
        <Flex mx="auto" w="full" maxW="6xl" align="center" justify="space-between" gap="4" px="6" py="5">
          <Wordmark size="footer" />
          <Flex as="nav" aria-label="Social" align="center" gap="1.5">
            <SocialLink href={X_URL} label="X">
              <XIcon />
            </SocialLink>
            <SocialLink href={GITHUB_URL} label="GitHub">
              <GitHubIcon />
            </SocialLink>
          </Flex>
        </Flex>
      </Box>
    </Box>
  );
}

function Wordmark({ size }: { size: "header" | "footer" }) {
  const header = size === "header";
  return (
    <NextLink href="/" style={{ color: "inherit", textDecoration: "none" }}>
      <Box
        as="span"
        display="inline-flex"
        alignItems="center"
        gap={header ? { base: "2.5", sm: "3" } : "2.5"}
        maxW="100%"
        fontFamily="heading"
        fontSize={header ? { base: "md", sm: "xl" } : "sm"}
        letterSpacing={header ? { base: "0.12em", sm: "0.16em" } : "0.14em"}
        lineHeight="1"
      >
        <img
          src="/mark.png"
          alt=""
          style={{ height: "2.15em", width: "auto", display: "block", flexShrink: 0 }}
        />
        <Box as="span" display="flex" flexDirection="column" gap="0.2em">
          <Box as="span">PERSEPOLIS</Box>
          <Box as="span">.SPACE</Box>
        </Box>
      </Box>
    </NextLink>
  );
}

function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Box
      asChild
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      p="0.5"
      rounded="md"
      color="fg.muted"
      _hover={{ color: "fg" }}
    >
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
        {children}
      </a>
    </Box>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        fill="currentColor"
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.56 9.56 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}
