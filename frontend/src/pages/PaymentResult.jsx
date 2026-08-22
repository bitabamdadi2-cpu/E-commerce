import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Container, Stack, Typography } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import { useEffect } from "react";
import { useCart } from "../context/CartContext";

const PaymentResult = ({ success }) => {
  const { fetchCart } = useCart();

  useEffect(() => {
    if (success) fetchCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [success]);

  return (
    <Container maxWidth="xs" sx={{ py: { xs: 8, sm: 14 } }}>
      <Stack alignItems="center" spacing={2} textAlign="center">
        {success ? (
          <CheckCircleRoundedIcon sx={{ fontSize: 84, color: "success.main" }} />
        ) : (
          <CancelRoundedIcon sx={{ fontSize: 84, color: "error.main" }} />
        )}
        <Typography variant="h5" fontWeight={800}>
          {success ? "پرداخت با موفقیت انجام شد" : "پرداخت ناموفق بود"}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {success
            ? "سفارش شما ثبت شد و به زودی پردازش می‌شود."
            : "متاسفانه تراکنش شما ناموفق بود. می‌توانید دوباره تلاش کنید."}
        </Typography>
        <Box sx={{ display: "flex", gap: 1.5, mt: 2 }}>
          <Button component={RouterLink} to="/orders" variant="contained">
            سفارش‌های من
          </Button>
          <Button component={RouterLink} to="/" color="inherit" variant="outlined">
            بازگشت به فروشگاه
          </Button>
        </Box>
      </Stack>
    </Container>
  );
};

export default PaymentResult;
