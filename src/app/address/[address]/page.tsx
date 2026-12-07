import type { Metadata } from "next";
import { Box } from "@chakra-ui/react";
import { AddressBoard } from "@/components/address-board";
import { SearchForm } from "@/components/search-form";
import { Shell } from "@/components/shell";
import { decodeAddress, loadAddressFigures, socialMetadata } from "@/lib/social";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ address: string }>;
}): Promise<Metadata> {
  const { address } = await params;
  const decoded = decodeAddress(address);
  return socialMetadata(await loadAddressFigures(decoded), `/address/${encodeURIComponent(decoded)}`);
}

export default async function AddressPage({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = await params;
  const decoded = decodeAddress(address);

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
