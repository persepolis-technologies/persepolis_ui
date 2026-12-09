import type { Metadata } from "next";
import { Box } from "@chakra-ui/react";
import { InstallSteps } from "@/components/install-steps";
import { PoolSummary } from "@/components/pool-summary";
import { SearchForm } from "@/components/search-form";
import { Shell } from "@/components/shell";
import { TopAddresses } from "@/components/top-addresses";
import { loadPoolFigures, socialMetadata } from "@/lib/social";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return socialMetadata(await loadPoolFigures(), "/");
}

export default function Home() {
  return (
    <Shell>
      <Box as="h1" fontFamily="heading" fontSize={{ base: "1.35rem", sm: "4xl" }} lineHeight="1.2">
        See your Public Pool
        <br />
        miners from anywhere.
      </Box>
      <PoolSummary />
      <SearchForm />
      <TopAddresses />
      <InstallSteps />
    </Shell>
  );
}
