import { Box } from "@chakra-ui/react";
import { PoolBoard } from "@/components/pool-board";
import { SearchForm } from "@/components/search-form";
import { Shell } from "@/components/shell";

export default function Home() {
  return (
    <Shell>
      <Box as="h1" fontFamily="heading" fontSize={{ base: "1.35rem", sm: "4xl" }} lineHeight="1.2">
        See your Public Pool
        <br />
        miners from anywhere.
      </Box>
      <SearchForm />
      <PoolBoard />
    </Shell>
  );
}
