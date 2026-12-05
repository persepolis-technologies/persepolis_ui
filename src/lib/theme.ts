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
      _before: {
        content: '""',
        display: "block",
        height: "6px",
        bg: "accent",
      },
    },
    "a:focus-visible, button:focus-visible, input:focus-visible": {
      outline: "2px solid",
      outlineColor: "accent",
      outlineOffset: "2px",
    },
    "@keyframes status-pulse": {
      "0%, 100%": { opacity: "1", transform: "scale(1)" },
      "50%": { opacity: "0.45", transform: "scale(0.72)" },
    },
  },
  theme: {
    tokens: {
      fonts: {
        heading: { value: 'Georgia, "Iowan Old Style", serif' },
        body: { value: '"Avenir Next", "Segoe UI", sans-serif' },
        mono: { value: "ui-monospace, SFMono-Regular, Menlo, monospace" },
      },
    },
    semanticTokens: {
      colors: {
        bg: {
          DEFAULT: { value: { _light: "#f3efe6", _dark: "#f3efe6" } },
        },
        fg: {
          DEFAULT: { value: { _light: "#221c16", _dark: "#221c16" } },
          muted: { value: { _light: "#6f655b", _dark: "#6f655b" } },
        },
        border: {
          DEFAULT: { value: { _light: "#ddd4c6", _dark: "#ddd4c6" } },
        },
        accent: {
          DEFAULT: { value: { _light: "#9a4e24", _dark: "#9a4e24" } },
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
