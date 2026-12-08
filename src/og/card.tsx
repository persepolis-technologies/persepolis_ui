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

// Link previews paint a title bar over the bottom of the image.
// The figure and the stats sit together above that band.
const LINK_BAR = 168;

function card(figures: SocialFigures, mark: string) {
  const lines = figures.address ? addressLines(figures.address, 48) : [];
  const addressSize = addressFontSize(lines);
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
          padding: "40px 64px 0",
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
        <div
          style={{
            display: "flex",
            flex: 1,
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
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
          <div style={{ marginTop: 16, fontSize: 22, color: MUTED }}>{figures.caption}</div>
          {figures.stats.length > 0 ? (
            <div style={{ display: "flex", alignItems: "baseline", marginTop: 44 }}>
              {figures.stats.map((stat, index) => (
                <div
                  key={stat.label}
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    marginLeft: index === 0 ? 0 : 56,
                  }}
                >
                  <div style={{ fontSize: 30, fontWeight: 700 }}>{stat.value}</div>
                  <div style={{ marginLeft: 10, fontSize: 20, color: MUTED }}>{stat.label}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ marginTop: 36, fontSize: 22, color: MUTED }}>Live figures unavailable</div>
          )}
        </div>
      </div>
      <div style={{ display: "flex", height: LINK_BAR }} />
    </div>
  );
}

function addressLines(address: string, perLine: number): string[] {
  if (address.length <= perLine) return [address];
  const lineCount = Math.ceil(address.length / perLine);
  const size = Math.ceil(address.length / lineCount);
  const lines: string[] = [];
  for (let index = 0; index < address.length; index += size) {
    lines.push(address.slice(index, index + size));
  }
  return lines;
}

function addressFontSize(lines: string[]): number {
  const longest = lines.reduce((max, line) => Math.max(max, line.length), 0);
  if (lines.length > 2) return 22;
  if (lines.length > 1 || longest > 48) return 24;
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
