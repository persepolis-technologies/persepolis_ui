import { Box, Grid, Text } from "@chakra-ui/react";
import { CopyStoreLink } from "@/components/copy-store-link";

const STEPS = [
  "Open the App Store on your Umbrel.",
  "Open Community App Stores and paste this link.",
  "Install Persepolis.",
];

export function InstallSteps() {
  return (
    <Box as="section" mt={{ base: "8", sm: "10" }} aria-labelledby="install-heading">
      <Text id="install-heading" as="h2" fontFamily="heading" fontSize={{ base: "xl", sm: "2xl" }}>
        Install on your Umbrel
      </Text>
      <Text mt="2" maxW="36rem" fontSize="sm" color="fg.muted">
        No signup or login. Search your Bitcoin address to see your miners.
      </Text>
      <Grid
        as="ol"
        mt="6"
        gap="4"
        templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }}
        css={{ listStyle: "none" }}
      >
        {STEPS.map((step, index) => (
          <Box as="li" key={step} display="flex" gap="3" alignItems="baseline">
            <Text as="span" fontFamily="heading" color="accent" flexShrink="0">
              {index + 1}
            </Text>
            <Text as="span" fontSize="sm">
              {step}
            </Text>
          </Box>
        ))}
      </Grid>
      <CopyStoreLink />
    </Box>
  );
}
