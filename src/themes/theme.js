import { createTheme } from "@mui/material";

const theme = createTheme({
  palette: {
    primary: {
      main: "#1E293B",
    },
    secondary: {
      main: "#2563EB",
    },
    background: {
      default: "#1E293B",
      paper: "#F8F8F8",
    },
    text: {
      primary: "#000000",
      secondary: "#636364",
    },
    error: {
      main: "#FF0000",
    },
  },
  typography: {
    fontFamily: "segoe-ui, Roboto, Helvetica, Arial, sans-serif",
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          borderRadius: "6px",
          fontSize:"14px",
          fontFamily: "segoe UI",
          fontWeight: "400",
          letterSpacing: "0.42px",
          lineHeight:"normal"
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: "12px",
          boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
        },
      },
    },
  },
});

export default theme;
