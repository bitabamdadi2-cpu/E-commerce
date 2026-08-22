import { Component } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error("Unhandled UI error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", p: 3 }}>
          <Stack alignItems="center" spacing={2} textAlign="center">
            <ErrorOutlineRoundedIcon sx={{ fontSize: 64, color: "error.main" }} />
            <Typography variant="h6" fontWeight={800}>
              مشکلی پیش آمد
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360 }}>
              خطایی غیرمنتظره رخ داد. لطفا صفحه را مجددا بارگذاری کنید.
            </Typography>
            <Button variant="contained" onClick={() => window.location.assign("/")}>
              بازگشت به صفحه اصلی
            </Button>
          </Stack>
        </Box>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
