"use client";
import { createTheme } from "@mui/material/styles";

export const colors = {
  ink: "#1B2230",
  muted: "#5E6878",
  line: "#DDE2E8",
  background: "#F4F6F8",
  paper: "#FFFFFF",
  glacier: "#1F4F7A",
};

/** Date tile colours per season: summer sun and winter glacier. */
export const seasonColors = {
  summer: { tile: "#FCEFD6", text: "#7A4A00", accent: "#E99A1C" },
  winter: { tile: "#E2EDF7", text: "#1F4F7A", accent: "#3D7BB0" },
  none: { tile: "#ECEFF2", text: "#5E6878", accent: "#A3ACB8" },
};

const displayFont = "var(--font-display), system-ui, sans-serif";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: colors.glacier },
    success: { main: "#1F7A4D" },
    error: { main: "#A8423A" },
    warning: { main: "#A35F00" },
    background: { default: colors.background, paper: colors.paper },
    text: { primary: colors.ink, secondary: colors.muted },
    divider: colors.line,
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
        root: {
          backgroundColor: colors.paper,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: colors.line },
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          color: colors.muted,
          borderColor: colors.line,
          backgroundColor: colors.paper,
          gap: 6,
          "&.Mui-selected": {
            backgroundColor: colors.ink,
            color: colors.paper,
            "&:hover": { backgroundColor: colors.ink },
          },
        },
      },
    },
    MuiLink: {
      defaultProps: { underline: "hover" },
    },
  },
});

export default theme;
