"use client";
import { createTheme } from "@mui/material/styles";

type SeasonSwatch = { tile: string; text: string; accent: string };
type SeasonPalette = { summer: SeasonSwatch; winter: SeasonSwatch; none: SeasonSwatch };

declare module "@mui/material/styles" {
  interface Palette {
    season: SeasonPalette;
  }
  interface PaletteOptions {
    season?: SeasonPalette;
  }
}

const displayFont = "var(--font-display), system-ui, sans-serif";

const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: "#1F4F7A" },
        success: { main: "#1F7A4D" },
        error: { main: "#A8423A" },
        warning: { main: "#A35F00" },
        background: { default: "#F4F6F8", paper: "#FFFFFF" },
        text: { primary: "#1B2230", secondary: "#5E6878" },
        divider: "#DDE2E8",
        season: {
          summer: { tile: "#FCEFD6", text: "#7A4A00", accent: "#E99A1C" },
          winter: { tile: "#E2EDF7", text: "#1F4F7A", accent: "#3D7BB0" },
          none: { tile: "#ECEFF2", text: "#5E6878", accent: "#A3ACB8" },
        },
      },
    },
    dark: {
      palette: {
        primary: { main: "#8DB8E8" },
        success: { main: "#4CC38A" },
        error: { main: "#E57B72" },
        warning: { main: "#E3A33B" },
        background: { default: "#10151D", paper: "#18202B" },
        text: { primary: "#E6EAF0", secondary: "#9AA4B2" },
        divider: "#2A3441",
        season: {
          summer: { tile: "#3A2A10", text: "#F5C776", accent: "#E99A1C" },
          winter: { tile: "#142C44", text: "#A9CBEE", accent: "#6FA6DA" },
          none: { tile: "#222B36", text: "#9AA4B2", accent: "#6B7685" },
        },
      },
    },
  },

  typography: {
    fontFamily: "var(--font-body), system-ui, sans-serif",
    h1: { fontFamily: displayFont, fontWeight: 700, letterSpacing: "-0.02em" },
    h2: { fontFamily: displayFont, fontWeight: 600, letterSpacing: "-0.01em" },
    h3: { fontFamily: displayFont, fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },

  shape: { borderRadius: 10 },

  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, paddingInline: 16 } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: (theme.vars || theme).palette.background.paper,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: (theme.vars || theme).palette.divider },
        }),
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: ({ theme }) => {
          const palette = (theme.vars || theme).palette;
          return {
            textTransform: "none",
            fontWeight: 600,
            gap: 6,
            color: palette.text.secondary,
            borderColor: palette.divider,
            backgroundColor: palette.background.paper,
            "&.Mui-selected, &.Mui-selected:hover": {
              backgroundColor: palette.text.primary,
              color: palette.background.paper,
            },
          };
        },
      },
    },
    MuiLink: {
      defaultProps: { underline: "hover" },
    },
  },
});

export default theme;
