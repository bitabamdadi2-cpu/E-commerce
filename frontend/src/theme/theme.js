import { createTheme } from "@mui/material/styles";
import { faIR } from "@mui/material/locale";

// ویترین — پالت قرمزِ فروشگاهیِ متراکم (الهام‌گرفته از دیجی‌کالا) با فونت وزیرمتن
const theme = createTheme(
  {
    direction: "rtl",
    palette: {
      mode: "light",
      primary: {
        main: "#ED1C24",
        light: "#FF5A54",
        dark: "#B3121A",
        contrastText: "#ffffff",
      },
      secondary: {
        main: "#FFA000",
        light: "#FFC947",
        dark: "#C67100",
        contrastText: "#111827",
      },
      success: { main: "#16a34a" },
      error: { main: "#D6001C" },
      warning: { main: "#FFA000" },
      info: { main: "#0ea5e9" },
      background: {
        default: "#f2f2f4",
        paper: "#ffffff",
      },
      text: {
        primary: "#1a1c1e",
        secondary: "#6b7280",
      },
      divider: "rgba(17, 24, 39, 0.09)",
      rating: "#FFA41C",
    },
    shape: {
      borderRadius: 8,
    },
    typography: {
      fontFamily: [
        "Vazirmatn",
        "Roboto",
        "Arial",
        "sans-serif",
      ].join(","),
      h1: { fontWeight: 800 },
      h2: { fontWeight: 800 },
      h3: { fontWeight: 700 },
      h4: { fontWeight: 700 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700 },
      button: { fontWeight: 600 },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
    },
    // دیجی‌کالا سایه‌های تخت و خیلی ریز استفاده می‌کنه، نه سایه‌های نرم و پخش‌شده‌ی SaaS
    shadows: [
      "none",
      "0 1px 2px rgba(17,24,39,0.05)",
      "0 1px 3px rgba(17,24,39,0.06)",
      "0 2px 4px rgba(17,24,39,0.07)",
      "0 2px 6px rgba(17,24,39,0.08)",
      "0 3px 8px rgba(17,24,39,0.08)",
      "0 4px 10px rgba(17,24,39,0.09)",
      "0 4px 12px rgba(17,24,39,0.09)",
      "0 5px 14px rgba(17,24,39,0.1)",
      "0 6px 16px rgba(17,24,39,0.1)",
      "0 6px 18px rgba(17,24,39,0.1)",
      "0 7px 20px rgba(17,24,39,0.1)",
      "0 8px 22px rgba(17,24,39,0.11)",
      "0 8px 24px rgba(17,24,39,0.11)",
      "0 9px 26px rgba(17,24,39,0.11)",
      "0 10px 28px rgba(17,24,39,0.11)",
      "0 10px 30px rgba(17,24,39,0.12)",
      "0 11px 32px rgba(17,24,39,0.12)",
      "0 12px 34px rgba(17,24,39,0.12)",
      "0 12px 36px rgba(17,24,39,0.12)",
      "0 13px 38px rgba(17,24,39,0.13)",
      "0 14px 40px rgba(17,24,39,0.13)",
      "0 14px 42px rgba(17,24,39,0.13)",
      "0 15px 44px rgba(17,24,39,0.13)",
      "0 16px 46px rgba(17,24,39,0.14)",
    ],
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            scrollbarWidth: "thin",
          },
          "*::-webkit-scrollbar": { width: 8, height: 8 },
          "*::-webkit-scrollbar-thumb": {
            backgroundColor: "rgba(237,28,36,0.3)",
            borderRadius: 8,
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 8, textTransform: "none", fontWeight: 700 },
          sizeLarge: { padding: "10px 22px" },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: "none" },
          rounded: { borderRadius: 10 },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            border: "1px solid rgba(17,24,39,0.08)",
          },
        },
      },
      MuiChip: {
        styleOverrides: { root: { fontWeight: 700, borderRadius: 6 } },
      },
      MuiTextField: {
        defaultProps: { size: "small" },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: "#ffffff",
            color: "#1a1c1e",
          },
        },
      },
      MuiTableCell: {
        styleOverrides: { head: { fontWeight: 700 } },
      },
      MuiRating: {
        styleOverrides: {
          root: { color: "#FFA41C" },
          iconEmpty: { color: "rgba(26,28,30,0.2)" },
        },
      },
    },
  },
  faIR,
);

export default theme;
