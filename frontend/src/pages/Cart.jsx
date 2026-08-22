import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Container,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import ShoppingCartRoundedIcon from "@mui/icons-material/ShoppingCartRounded";
import { assetUrl } from "../api/axiosClient";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../utils/format";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";

const Cart = () => {
  const { cart, loading, addItem, removeItem, busyVariantId } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [removingId, setRemovingId] = useState(null);

  const removeCompletely = async (item) => {
    setRemovingId(item.productVariantId._id);
    for (let i = 0; i < item.quantity; i++) {
      // eslint-disable-next-line no-await-in-loop
      await removeItem(item.productVariantId._id);
    }
    setRemovingId(null);
  };

  if (!isAuthenticated) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <EmptyState
          icon={<ShoppingCartRoundedIcon sx={{ fontSize: 56 }} />}
          title="ابتدا وارد حساب کاربری خود شوید"
          description="برای مشاهده و مدیریت سبد خرید باید وارد شوید."
          actionLabel="ورود / ثبت‌نام"
          onAction={() => navigate("/login")}
        />
      </Container>
    );
  }

  if (loading) return <LoadingState label="در حال بارگذاری سبد خرید..." minHeight={400} />;

  if (!cart?.items?.length) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <EmptyState
          icon={<ShoppingCartRoundedIcon sx={{ fontSize: 56 }} />}
          title="سبد خرید شما خالی است"
          description="محصولات مورد علاقه‌تان را به سبد خرید اضافه کنید."
          actionLabel="مشاهده محصولات"
          onAction={() => navigate("/products")}
        />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={800} sx={{ mb: 3 }}>
        سبد خرید
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Stack spacing={2}>
            {cart.items.map((item) => {
              const pv = item.productVariantId;
              const isBusy = busyVariantId === pv._id || removingId === pv._id;
              return (
                <Paper key={pv._id} variant="outlined" sx={{ p: 2 }}>
                  <Stack direction="row" spacing={2}>
                    <Box
                      component={RouterLink}
                      to={`/products/${item.productId._id}`}
                      sx={{ width: 84, height: 84, borderRadius: 2, overflow: "hidden", flexShrink: 0, bgcolor: "background.default" }}
                    >
                      {item.productId.images?.[0] && (
                        <Box
                          component="img"
                          src={assetUrl(item.productId.images[0])}
                          sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      )}
                    </Box>
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography
                        component={RouterLink}
                        to={`/products/${item.productId._id}`}
                        variant="body2"
                        fontWeight={700}
                        sx={{ textDecoration: "none", color: "text.primary" }}
                        noWrap
                      >
                        {item.productId.title}
                      </Typography>
                      {pv.variantId?.value && (
                        <Typography variant="caption" color="text.secondary">
                          {pv.variantId.type === "color" ? "رنگ" : "سایز"}: {pv.variantId.value}
                        </Typography>
                      )}
                      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1.5 }}>
                        <Paper variant="outlined" sx={{ display: "flex", alignItems: "center", borderRadius: 3 }}>
                          <IconButton
                            size="small"
                            disabled={isBusy}
                            onClick={() => removeItem(pv._id)}
                          >
                            <RemoveRoundedIcon fontSize="small" />
                          </IconButton>
                          <Typography sx={{ px: 1.5, minWidth: 20, textAlign: "center" }}>
                            {item.quantity}
                          </Typography>
                          <IconButton
                            size="small"
                            disabled={isBusy || item.quantity >= pv.quantity}
                            onClick={() => addItem(item.productId._id, pv._id)}
                          >
                            <AddRoundedIcon fontSize="small" />
                          </IconButton>
                        </Paper>
                        <Typography fontWeight={800}>
                          {formatPrice(pv.priceAfterDiscount * item.quantity)}
                        </Typography>
                      </Stack>
                    </Box>
                    <IconButton
                      size="small"
                      color="error"
                      disabled={isBusy}
                      onClick={() => removeCompletely(item)}
                    >
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Paper>
              );
            })}
          </Stack>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper variant="outlined" sx={{ p: 2.5, position: { md: "sticky" }, top: 90 }}>
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
              خلاصه سفارش
            </Typography>
            <Stack spacing={1.25}>
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="body2" color="text.secondary">
                  جمع کل
                </Typography>
                <Typography variant="body2">{formatPrice(cart.totalPrice)}</Typography>
              </Stack>
              {cart.totalPrice !== cart.totalPriceAfterDiscount && (
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    تخفیف
                  </Typography>
                  <Typography variant="body2" color="error.main">
                    {formatPrice(cart.totalPrice - cart.totalPriceAfterDiscount)}-
                  </Typography>
                </Stack>
              )}
              <Divider />
              <Stack direction="row" justifyContent="space-between">
                <Typography fontWeight={700}>مبلغ قابل پرداخت</Typography>
                <Typography fontWeight={800} color="primary.main">
                  {formatPrice(cart.totalPriceAfterDiscount)}
                </Typography>
              </Stack>
            </Stack>
            <Button
              fullWidth
              variant="contained"
              size="large"
              sx={{ mt: 2.5 }}
              onClick={() => navigate("/checkout")}
            >
              ادامه فرآیند خرید
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Cart;
