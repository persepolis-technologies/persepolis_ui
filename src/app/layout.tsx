import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Provider } from "@/components/provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Persepolis",
  description: "Dashboard for home Bitcoin miners reporting to the Persepolis canister.",
  openGraph: {
    title: "Persepolis",
    description: "Dashboard for home Bitcoin miners reporting to the Persepolis canister.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Persepolis",
    description: "Dashboard for home Bitcoin miners reporting to the Persepolis canister.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
