import { CARD_SIZE, renderSocialImage } from "@/og/card";
import { decodeAddress, loadAddressFigures } from "@/lib/social";

export const alt = "Persepolis address hashrate";
export const size = CARD_SIZE;
export const contentType = "image/png";
export const runtime = "nodejs";
export const revalidate = 60;

export default async function Image({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  return renderSocialImage(await loadAddressFigures(decodeAddress(address)));
}
