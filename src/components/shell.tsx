import NextLink from "next/link";
import { Box, Flex } from "@chakra-ui/react";
import { LoginPair } from "@/components/login-pair";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <Box display="flex" flexDirection="column" flex="1">
      <Box as="header" borderBottomWidth="1px" borderColor="border">
        <Flex mx="auto" w="full" maxW="6xl" align="center" justify="space-between" gap={{ base: "3", sm: "4" }} px={{ base: "4", sm: "6" }} py={{ base: "3", sm: "5" }}>
          <Wordmark />
          <LoginPair />
        </Flex>
      </Box>
      <Box as="main" display="flex" flexDirection="column" flex="1" mx="auto" w="full" maxW="6xl" px={{ base: "4", sm: "6" }} py={{ base: "6", sm: "10" }}>
        {children}
      </Box>
    </Box>
  );
}

function Wordmark() {
  return (
    <NextLink href="/" style={{ color: "inherit", textDecoration: "none" }}>
      <Box
        as="span"
        display="inline-flex"
        alignItems="center"
        gap={{ base: "2.5", sm: "3" }}
        maxW="100%"
        fontFamily="heading"
        fontSize={{ base: "md", sm: "xl" }}
        letterSpacing={{ base: "0.12em", sm: "0.16em" }}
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
