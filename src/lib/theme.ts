import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const config = defineConfig({
  globalCss: {
    html: {
      height: "100%",
    },
    body: {
      minHeight: "100%",
      display: "flex",
      flexDirection: "column",
      bg: "bg",
      color: "fg",
      fontFamily: "body",
    },
  },
  theme: {
    tokens: {
      fonts: {
        heading: { value: "var(--font-geist-sans), sans-serif" },
        body: { value: "var(--font-geist-sans), sans-serif" },
        mono: { value: "var(--font-geist-mono), ui-monospace, monospace" },
      },
      colors: {
        gold: {
          500: { value: "#f5c16c" },
        },
      },
    },
    semanticTokens: {
      colors: {
        bg: {
          DEFAULT: { value: { _light: "#0a0a0a", _dark: "#0a0a0a" } },
          panel: { value: { _light: "#141414", _dark: "#141414" } },
        },
        fg: {
          DEFAULT: { value: { _light: "#ededed", _dark: "#ededed" } },
          muted: { value: { _light: "#a1a1aa", _dark: "#a1a1aa" } },
        },
        border: {
          DEFAULT: {
            value: {
              _light: "rgba(255, 255, 255, 0.08)",
              _dark: "rgba(255, 255, 255, 0.08)",
            },
          },
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
