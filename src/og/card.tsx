import { readFile } from "node:fs/promises";
import { ImageResponse } from "next/og";
import type { SocialFigures } from "@/lib/social";

export const CARD_SIZE = { width: 1200, height: 630 };

const BG = "#f3efe6";
const FG = "#221c16";
const MUTED = "#6f655b";
const ACCENT = "#9a4e24";

type Assets = {
  mark: string;
  fonts: {
    name: string;
    data: ArrayBuffer;
    weight: 400 | 700;
    style: "normal";
  }[];
};

let assetsPromise: Promise<Assets> | null = null;

export function renderSocialImage(figures: SocialFigures) {
  return loadAssets().then(
    (assets) =>
      new ImageResponse(card(figures, assets.mark), {
        ...CARD_SIZE,
        fonts: assets.fonts,
      }),
  );
}

function card(figures: SocialFigures, mark: string) {
  const lines = figures.address ? addressLines(figures.address) : [];
  const addressSize = addressFontSize(lines.length, figures.address?.length ?? 0);
  const figureSize = figureFontSize(figures.value);
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: BG,
        color: FG,
        fontFamily: "Inter",
      }}
    >
      <div style={{ height: 6, width: "100%", background: ACCENT }} />
      <div
        style={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          justifyContent: "space-between",
          // Link previews paint a bar over the bottom of the image.
          // The extra padding keeps the stat row above that bar.
          padding: "44px 64px 124px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* Same arch used in the site header. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mark} alt="" width={52} height={67} />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginLeft: 16,
                fontFamily: "Libre Baskerville",
                fontSize: 26,
                letterSpacing: 4,
                lineHeight: 1,
              }}
            >
              <div>PERSEPOLIS</div>
              <div style={{ marginTop: 6 }}>.SPACE</div>
            </div>
          </div>
          {figures.eyebrow ? <div style={{ fontSize: 22, color: MUTED }}>{figures.eyebrow}</div> : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {figures.address ? (
            <div style={{ display: "flex", flexDirection: "column", marginBottom: 22 }}>
              {lines.map((line, index) => (
                <div
                  key={`${index}-${line}`}
                  style={{
                    fontFamily: "IBM Plex Mono",
                    fontSize: addressSize,
                    lineHeight: 1.35,
                  }}
                >
                  {line}
                </div>
              ))}
            </div>
          ) : null}
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <div style={{ fontSize: figureSize, fontWeight: 700, letterSpacing: -2, lineHeight: 0.9 }}>
              {figures.value}
            </div>
            {figures.unit ? (
              <div style={{ marginLeft: 16, marginBottom: 8, fontSize: 34 }}>{figures.unit}</div>
            ) : null}
          </div>
          <div style={{ marginTop: 14, fontSize: 22, color: MUTED }}>{figures.caption}</div>
        </div>
        <div style={{ display: "flex" }}>
          {figures.stats.length > 0 ? (
            figures.stats.map((stat) => (
              <div key={stat.label} style={{ display: "flex", flexDirection: "column", width: 250 }}>
                <div style={{ fontSize: 32, fontWeight: 700 }}>{stat.value}</div>
                <div style={{ marginTop: 6, fontSize: 18, color: MUTED }}>{stat.label}</div>
              </div>
            ))
          ) : (
            <div style={{ fontSize: 22, color: MUTED }}>Live figures unavailable</div>
          )}
        </div>
      </div>
    </div>
  );
}

function addressLines(address: string): string[] {
  if (address.length <= 64) return [address];
  const size = 42;
  const lines: string[] = [];
  for (let index = 0; index < address.length; index += size) {
    lines.push(address.slice(index, index + size));
  }
  return lines;
}

function addressFontSize(lineCount: number, length: number): number {
  if (lineCount > 1 || length > 48) return 24;
  return 28;
}

function figureFontSize(value: string): number {
  if (value.length <= 6) return 92;
  if (value.length <= 8) return 76;
  return 64;
}

function loadAssets(): Promise<Assets> {
  if (!assetsPromise) {
    assetsPromise = readAssets().catch((error: unknown) => {
      assetsPromise = null;
      throw error;
    });
  }
  return assetsPromise;
}

async function readAssets(): Promise<Assets> {
  const [regular, bold, mono, serif, mark] = await Promise.all([
    readFile(new URL("./Inter-Regular.ttf", import.meta.url)),
    readFile(new URL("./Inter-Bold.ttf", import.meta.url)),
    readFile(new URL("./IBMPlexMono-Regular.ttf", import.meta.url)),
    readFile(new URL("./LibreBaskerville-Regular.ttf", import.meta.url)),
    readFile(new URL("./mark.png", import.meta.url)),
  ]);
  return {
    mark: `data:image/png;base64,${mark.toString("base64")}`,
    fonts: [
      { name: "Inter", data: toArrayBuffer(regular), weight: 400, style: "normal" },
      { name: "Inter", data: toArrayBuffer(bold), weight: 700, style: "normal" },
      { name: "IBM Plex Mono", data: toArrayBuffer(mono), weight: 400, style: "normal" },
      { name: "Libre Baskerville", data: toArrayBuffer(serif), weight: 400, style: "normal" },
    ],
  };
}

function toArrayBuffer(buffer: Buffer): ArrayBuffer {
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
}
