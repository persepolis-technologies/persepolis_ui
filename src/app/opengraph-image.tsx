import { CARD_SIZE, renderSocialImage } from "@/og/card";
import { loadPoolFigures } from "@/lib/social";

export const alt = "Persepolis pool hashrate";
export const size = CARD_SIZE;
export const contentType = "image/png";
export const runtime = "nodejs";
export const revalidate = 60;

export default async function Image() {
  return renderSocialImage(await loadPoolFigures());
}
