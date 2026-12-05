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
              gap={{ base: "2", sm: "2.5" }}
              maxW="100%"
              fontFamily="heading"
              fontSize={{ base: "sm", sm: "xl" }}
              letterSpacing={{ base: "0.1em", sm: "0.14em" }}
              lineHeight="1"
            >
              <Box
                as="img"
                src="/mark.png"
                alt=""
                h="1.45em"
                w="auto"
                display="block"
                flexShrink="0"
              />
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
