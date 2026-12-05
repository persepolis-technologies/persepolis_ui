import NextLink from "next/link";
import { Box } from "@chakra-ui/react";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <Box flex="1">
      <Box as="header" borderBottomWidth="1px" borderColor="border">
        <Box mx="auto" w="full" maxW="6xl" px="6" py="5">
          <NextLink href="/" style={{ color: "inherit", textDecoration: "none" }}>
            <Box as="span" fontFamily="heading" fontSize="xl" letterSpacing="0.16em">
              PERSEPOLIS.SPACE
            </Box>
          </NextLink>
        </Box>
      </Box>
      <Box as="main" mx="auto" w="full" maxW="6xl" px="6" py="10">
        {children}
      </Box>
    </Box>
  );
}
