import { Link as RouterLink } from "react-router-dom";
import { Box, Container, Divider, Grid, Link, Stack, Typography } from "@mui/material";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import SupportAgentRoundedIcon from "@mui/icons-material/SupportAgentRounded";

const APP_NAME = import.meta.env.VITE_APP_NAME || "ویترین";

const perks = [
  { icon: <LocalShippingRoundedIcon color="primary" />, title: "ارسال سریع", desc: "به سراسر ایران" },
  { icon: <VerifiedRoundedIcon color="primary" />, title: "ضمانت اصالت", desc: "کالای اورجینال" },
  { icon: <SupportAgentRoundedIcon color="primary" />, title: "پشتیبانی ۲۴ ساعته", desc: "همیشه در کنار شما" },
  { icon: <StorefrontRoundedIcon color="primary" />, title: "پرداخت امن", desc: "درگاه زرین‌پال" },
];

const Footer = () => (
  <Box component="footer" sx={{ mt: 8, bgcolor: "#ffffff", borderTop: "1px solid", borderColor: "divider" }}>
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {perks.map((p) => (
          <Grid item xs={6} sm={3} key={p.title}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              {p.icon}
              <Box>
                <Typography variant="body2" fontWeight={700}>
                  {p.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {p.desc}
                </Typography>
              </Box>
            </Stack>
          </Grid>
        ))}
      </Grid>
      <Divider sx={{ mb: 3 }} />
      <Grid container spacing={4}>
        <Grid item xs={12} sm={4}>
          <Typography variant="h6" fontWeight={800} color="primary.main" gutterBottom>
            {APP_NAME}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            فروشگاه اینترنتی {APP_NAME}، خرید آسان و مطمئن با بهترین قیمت‌ها.
          </Typography>
        </Grid>
        <Grid item xs={6} sm={4}>
          <Typography variant="subtitle2" gutterBottom>
            دسترسی سریع
          </Typography>
          <Stack spacing={0.75}>
            <Link component={RouterLink} to="/products" underline="hover" color="text.secondary" variant="body2">
              محصولات
            </Link>
            <Link component={RouterLink} to="/orders" underline="hover" color="text.secondary" variant="body2">
              سفارش‌های من
            </Link>
            <Link component={RouterLink} to="/favorites" underline="hover" color="text.secondary" variant="body2">
              علاقه‌مندی‌ها
            </Link>
          </Stack>
        </Grid>
        <Grid item xs={6} sm={4}>
          <Typography variant="subtitle2" gutterBottom>
            حساب کاربری
          </Typography>
          <Stack spacing={0.75}>
            <Link component={RouterLink} to="/login" underline="hover" color="text.secondary" variant="body2">
              ورود / ثبت‌نام
            </Link>
            <Link component={RouterLink} to="/addresses" underline="hover" color="text.secondary" variant="body2">
              آدرس‌های من
            </Link>
            <Link component={RouterLink} to="/profile" underline="hover" color="text.secondary" variant="body2">
              پروفایل
            </Link>
          </Stack>
        </Grid>
      </Grid>
      <Divider sx={{ my: 3 }} />
      <Typography variant="caption" color="text.secondary">
        © {new Date().getFullYear()} تمامی حقوق برای {APP_NAME} محفوظ است.
      </Typography>
    </Container>
  </Box>
);

export default Footer;
