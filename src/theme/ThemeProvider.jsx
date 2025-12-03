import { createTheme, ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { useMemo } from "react";
import PropTypes from "prop-types";

import palette from "./palette";
import typography from "./typography";
import componentsOverride from "./overrides";

export default function AppThemeProvider({ children }) {
  const themePalette = useMemo(() => palette(), []);

  let themeDefault = createTheme({
    breakpoints: {
      values: {
        xs: 0,
        sm: 768,
        md: 1024,
        lg: 1266,
        xl: 1440,
      },
    },
    direction: "ltr",
    palette: themePalette,
  });

  let theme = createTheme({
    ...themeDefault,
    typography: typography(themeDefault),
  });

  theme.components = componentsOverride(theme);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}

AppThemeProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
