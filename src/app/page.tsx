import { Box } from "@chakra-ui/react";
import { PoolBoard } from "@/components/pool-board";
import { SearchForm } from "@/components/search-form";
import { Shell } from "@/components/shell";

export default function Home() {
  return (
    <Shell>
      <Box as="h1" fontFamily="heading" fontSize={{ base: "3xl", sm: "4xl" }} lineHeight="1.15" maxW="16ch">
        See your Public Pool miners from anywhere.
      </Box>
      <SearchForm />
      <PoolBoard />
    </Shell>
  );
}
