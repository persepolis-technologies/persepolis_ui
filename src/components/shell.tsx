import NextLink from "next/link";
import { Box } from "@chakra-ui/react";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <Box flex="1">
      <Box as="header" borderBottomWidth="1px" borderColor="border">
        <Box mx="auto" w="full" maxW="6xl" px="6" py="5">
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
        </Box>
      </Box>
      <Box as="main" mx="auto" w="full" maxW="6xl" px="6" py="10">
        {children}
      </Box>
    </Box>
  );
}
