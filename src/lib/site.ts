export function siteUrl(): URL {
  if (process.env.VERCEL_ENV === "production") return new URL("https://persepolis.space");
  if (process.env.VERCEL_URL) return new URL(`https://${process.env.VERCEL_URL}`);
  return new URL("http://localhost:3000");
}
