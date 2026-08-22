import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Grid,
  Paper,
  Radio,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import LocalOfferRoundedIcon from "@mui/icons-material/LocalOfferRounded";
import { useSnackbar } from "notistack";
import { useCart } from "../context/CartContext";
import addressService from "../api/services/addressService";
import discountCodeService from "../api/services/discountCodeService";
import { requestPayment } from "../api/services/orderService";
import { formatPrice } from "../utils/format";
import AddressForm from "../components/common/AddressForm";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";

const Checkout = () => {
  const { cart, loading: cartLoading, fetchCart } = useCart();
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState("");
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [formOpen, setFormOpen] = useState(false);

  const [code, setCode] = useState("");
  const [checkingCode, setCheckingCode] = useState(false);
  const [finalPrice, setFinalPrice] = useState(null);
  const [codeError, setCodeError] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const loadAddresses = async () => {
    setLoadingAddresses(true);
    try {
      const res = await addressService.getAll({ limit: 50 });
      setAddresses(res.data || []);
      if (res.data?.length && !addressId) setAddressId(res.data[0]._id);
    } finally {
      setLoadingAddresses(false);
    }
  };

  useEffect(() => {
    loadAddresses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCheckCode = async () => {
    if (!code.trim()) return;
    setCheckingCode(true);
    setCodeError("");
    try {
      const res = await discountCodeService.checkCode(code.trim());
      setFinalPrice(res.data);
      enqueueSnackbar("کد تخفیف با موفقیت اعمال شد", { variant: "success" });
    } catch (err) {
      setFinalPrice(null);
      setCodeError(err.message);
    } finally {
      setCheckingCode(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!addressId) {
      enqueueSnackbar("لطفا یک آدرس انتخاب کنید", { variant: "warning" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await requestPayment(addressId, code.trim() || undefined);
      if (res.bankGateway) {
        window.location.href = res.bankGateway;
      }
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
      fetchCart();
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddressCreated = async (form) => {
    try {
      const res = await addressService.create(form);
      setFormOpen(false);
      await loadAddresses();
      setAddressId(res.data._id);
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    }
  };

  if (cartLoading || loadingAddresses) return <LoadingState minHeight={400} />;

  if (!cart?.items?.length) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <EmptyState title="سبد خرید شما خالی است" actionLabel="مشاهده محصولات" onAction={() => navigate("/products")} />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={800} sx={{ mb: 3 }}>
        تسویه حساب
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Paper variant="outlined" sx={{ p: 2.5, mb: 3 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <LocationOnRoundedIcon color="primary" fontSize="small" />
                <Typography variant="subtitle1" fontWeight={700}>
                  آدرس تحویل سفارش
                </Typography>
              </Stack>
              <Button size="small" onClick={() => setFormOpen(true)}>
                + آدرس جدید
              </Button>
            </Stack>

            {addresses.length === 0 ? (
              <EmptyState
                title="آدرسی ثبت نشده"
                description="برای ادامه، یک آدرس جدید اضافه کنید."
                minHeight={120}
              />
            ) : (
              <Stack spacing={1.5}>
                {addresses.map((addr) => (
                  <Paper
                    key={addr._id}
                    variant="outlined"
                    onClick={() => setAddressId(addr._id)}
                    sx={{
                      p: 1.5,
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 1,
                      cursor: "pointer",
                      borderColor: addressId === addr._id ? "primary.main" : "divider",
                      bgcolor: addressId === addr._id ? "action.hover" : "transparent",
                    }}
                  >
                    <Radio checked={addressId === addr._id} size="small" />
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip size="small" label={addr.title} />
                        <Typography variant="caption" color="text.secondary">
                          {addr.province}، {addr.city}
                        </Typography>
                      </Stack>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {addr.description} - پلاک {addr.NO}
                      </Typography>
                    </Box>
                  </Paper>
                ))}
              </Stack>
            )}
          </Paper>

          <Paper variant="outlined" sx={{ p: 2.5 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <LocalOfferRoundedIcon color="primary" fontSize="small" />
              <Typography variant="subtitle1" fontWeight={700}>
                کد تخفیف
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1.5}>
              <TextField
                size="small"
                fullWidth
                placeholder="کد تخفیف خود را وارد کنید"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                error={Boolean(codeError)}
                helperText={codeError}
              />
              <Button variant="outlined" onClick={handleCheckCode} disabled={checkingCode}>
                اعمال کد
              </Button>
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper variant="outlined" sx={{ p: 2.5, position: { md: "sticky" }, top: 90 }}>
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
              خلاصه سفارش
            </Typography>
            <Stack spacing={1.25}>
              {cart.items.map((item) => (
                <Stack direction="row" justifyContent="space-between" key={item.productVariantId._id}>
                  <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 220 }}>
                    {item.productId.title} × {item.quantity}
                  </Typography>
                  <Typography variant="body2">
                    {formatPrice(item.productVariantId.priceAfterDiscount * item.quantity)}
                  </Typography>
                </Stack>
              ))}
              <Divider />
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="body2" color="text.secondary">
                  جمع سبد خرید
                </Typography>
                <Typography variant="body2">{formatPrice(cart.totalPriceAfterDiscount)}</Typography>
              </Stack>
              {finalPrice != null && (
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="success.main">
                    مبلغ پس از کد تخفیف
                  </Typography>
                  <Typography variant="body2" color="success.main" fontWeight={700}>
                    {formatPrice(finalPrice)}
                  </Typography>
                </Stack>
              )}
              <Divider />
              <Stack direction="row" justifyContent="space-between">
                <Typography fontWeight={700}>مبلغ نهایی قابل پرداخت</Typography>
                <Typography fontWeight={800} color="primary.main">
                  {formatPrice(finalPrice ?? cart.totalPriceAfterDiscount)}
                </Typography>
              </Stack>
            </Stack>
            <Button
              fullWidth
              size="large"
              variant="contained"
              sx={{ mt: 2.5 }}
              disabled={submitting || !addressId}
              onClick={handlePlaceOrder}
            >
              پرداخت و ثبت سفارش
            </Button>
          </Paper>
        </Grid>
      </Grid>

      <AddressForm open={formOpen} onClose={() => setFormOpen(false)} onSubmit={handleAddressCreated} />
    </Container>
  );
};

export default Checkout;
