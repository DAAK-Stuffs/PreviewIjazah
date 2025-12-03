// Theme palette adapted from saas/uikit/react theme
export default function palette() {
  const textPrimary = "#1A1C1E";
  const textSecondary = "#42474E";
  const divider = "#C2C7CE";
  const background = "#FFF";

  return {
    primary: {
      lighter: "#CCE5FF",
      light: "#92CCFF",
      main: "#006397",
      dark: "#004B73",
      darker: "#001D31",
    },
    secondary: {
      lighter: "#D3E4F8",
      light: "#B7C8DB",
      main: "#4F6070",
      dark: "#384858",
      darker: "#0B1D2B",
    },
    success: {
      lighter: "#D5F5E3",
      light: "#82E0AA",
      main: "#00D27A",
      dark: "#00954F",
      darker: "#005C30",
    },
    warning: {
      lighter: "#FEF3E2",
      light: "#FDD8A1",
      main: "#F5803E",
      dark: "#C45A1E",
      darker: "#8B3A0E",
    },
    error: {
      lighter: "#FFEBEE",
      light: "#FFCDD2",
      main: "#F44336",
      dark: "#D32F2F",
      darker: "#B71C1C",
    },
    grey: {
      50: "#F9F9FC",
      100: "#F1F4F9",
      200: "#EBEEF3",
      300: "#E6E8EE",
      400: "#E2E2E5",
      500: "#D7DADF",
      600: divider,
      700: "#72787E",
      800: textSecondary,
      900: textPrimary,
    },
    text: {
      primary: textPrimary,
      secondary: textSecondary,
    },
    divider,
    background: {
      default: background,
      paper: "#FFF",
    },
  };
}
