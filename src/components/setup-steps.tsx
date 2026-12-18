import { Box, Grid, Text } from "@chakra-ui/react";
import { CopyStoreLink } from "@/components/copy-store-link";

const INSTALL_STEPS = [
  "Open the App Store on your Umbrel.",
  "Open Community App Stores and paste this link.",
  "Install Persepolis.",
];

const PAIR_STEPS = [
  "Log in to persepolis.space and copy your User ID.",
  "Open the Persepolis app on your Umbrel.",
  "Paste the User ID.",
];

export function SetupSteps() {
  return (
    <Box
      as="section"
      mt={{ base: "8", sm: "10" }}
      aria-label="Set up"
      px={{ base: "4", sm: "5" }}
      py={{ base: "4", sm: "5" }}
      borderWidth="1px"
      borderColor="#e6dfd4"
      bg="#f7f4ee"
      rounded="lg"
      maxW="100%"
      overflow="hidden"
    >
      <Grid templateColumns={{ base: "minmax(0, 1fr)", md: "minmax(0, 1fr) minmax(0, 1fr)" }} gap={{ base: "6", md: "8" }}>
        <Box minW="0">
          <Text id="install-heading" as="h2" fontFamily="heading" fontSize={{ base: "xl", sm: "2xl" }}>
            Install on your Umbrel
          </Text>
          <Text mt="2" fontSize="sm" color="fg.muted">
            Search your Bitcoin address to see your miners. Watching them does not require a login.
          </Text>
          <StepList steps={INSTALL_STEPS} />
          <CopyStoreLink />
        </Box>
        <Box
          minW="0"
          pt={{ base: "6", md: "0" }}
          borderTopWidth={{ base: "1px", md: "0" }}
          borderLeftWidth={{ base: "0", md: "1px" }}
          borderColor="#e6dfd4"
          pl={{ base: "0", md: "8" }}
        >
          <Text id="pairing-heading" as="h2" fontFamily="heading" fontSize={{ base: "xl", sm: "2xl" }}>
            Pair to control
          </Text>
          <Text mt="2" fontSize="sm" color="fg.muted">
            Pairing is optional. Log in only if you want to use controls from the website.
          </Text>
          <StepList steps={PAIR_STEPS} />
        </Box>
      </Grid>
    </Box>
  );
}

function StepList({ steps }: { steps: string[] }) {
  return (
    <Box as="ol" mt="4" display="flex" flexDirection="column" gap="3" css={{ listStyle: "none" }}>
      {steps.map((step, index) => (
        <Box as="li" key={step} display="flex" gap="3" alignItems="baseline">
          <Text as="span" fontFamily="heading" color="accent" flexShrink="0">
            {index + 1}
          </Text>
          <Text as="span" fontSize="sm">
            {step}
          </Text>
        </Box>
      ))}
    </Box>
  );
}
