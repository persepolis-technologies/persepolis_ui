import { Box } from "@chakra-ui/react";
import { AddressBoard } from "@/components/address-board";
import { SearchForm } from "@/components/search-form";
import { Shell } from "@/components/shell";

export default async function AddressPage({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = await params;
  const decoded = decodeURIComponent(address);

  return (
    <Shell>
      <Box as="h1" fontFamily="heading" fontSize={{ base: "3xl", sm: "4xl" }} lineHeight="1.15">
        Miners
      </Box>
      <SearchForm key={decoded} initial={decoded} />
      <AddressBoard address={decoded} />
    </Shell>
  );
}
