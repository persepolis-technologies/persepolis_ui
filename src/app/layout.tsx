import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Provider } from "@/components/provider";
import { siteUrl } from "@/lib/site";
import "./status.css";

const description = "See your Public Pool miners from anywhere.";

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: "Persepolis",
  description,
  openGraph: {
    title: "Persepolis",
    description,
    siteName: "Persepolis",
    type: "website",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Persepolis",
    description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <Provider>{children}</Provider>
        <SpeedInsights />
      </body>
    </html>
  );
}
