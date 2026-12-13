import { createTheme } from "@mui/material/styles";
import shadow from "./shadow";
import typography from "./typography";

/**
 * LIGHT THEME (DEFAULT)
 */
const light = {
  palette: {
    mode: "light" as const,
    background: {
      default: "#F6F8FA",
      paper: "#FFFFFF",
    },
    primary: {
      contrastText: "#29343D",
      main: "#A5B8A8",
    },
    secondary: {
      contrastText: "#29343D",
      main: "#E3E8EC",
    },
    text: {
      primary: "#29343D",
      secondary: "#647581",
      dark: "#29343D",
    },
  },
  components: {
    MuiContainer: {
      styleOverrides: {
        root: {
          height: "100%",
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        html: { height: "100%" },
        body: {
          background: "#F6F8FA",
          color: "#29343D",
          fontFamily: '"Inter", "Helvetica Neue", Arial, sans-serif',
          height: "100%",
          minHeight: "100%",
        },
      },
    },
  },
  shadow,
  typography,
};

// A custom theme for this app
let theme = createTheme(light);
theme = createTheme(theme, {
  components: {
    MuiContainer: {
      styleOverrides: {
        maxWidthLg: {
          [theme.breakpoints.up("lg")]: {
            maxWidth: "1300px",
          },
        },
      },
    },
  },
});

export default theme;
