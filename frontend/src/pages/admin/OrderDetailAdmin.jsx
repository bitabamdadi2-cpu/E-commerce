import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Divider, Grid, MenuItem, Paper, Select, Stack, Typography } from "@mui/material";
import { useSnackbar } from "notistack";
import { getOrder, updateOrder } from "../../api/services/orderService";
import productService from "../../api/services/productService";
import productVariantService from "../../api/services/productVariantService";
import { assetUrl } from "../../api/axiosClient";
import { formatDateTime, formatPrice, orderStatusLabel } from "../../utils/format";
import LoadingState from "../../components/common/LoadingState";
import EmptyState from "../../components/common/EmptyState";
import AdminPageHeader from "../../components/admin/AdminPageHeader";

const STATUS_OPTIONS = ["pending", "success", "failed"];

const OrderDetailAdmin = () => {
  const { id } = useParams();
  const { enqueueSnackbar } = useSnackbar();
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await getOrder(id);
        const o = res.data?.[0];
        if (cancelled) return;
        setOrder(o);
        if (o?.items?.length) {
          const enriched = await Promise.all(
            o.items.map(async (item) => {
              try {
                const [productRes, variantRes] = await Promise.all([
                  productService.getOne(item.productId),
                  productVariantService.getOne(item.productVariantId, { populate: "variantId" }),
                ]);
                return { ...item, product: productRes.data?.[0], variant: variantRes.data?.[0] };
              } catch {
                return item;
              }
            }),
          );
          if (!cancelled) setItems(enriched);
        }
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleStatusChange = async (status) => {
    setUpdatingStatus(true);
    try {
      await updateOrder(id, { status });
      setOrder((o) => ({ ...o, status }));
      enqueueSnackbar("وضعیت سفارش بروزرسانی شد", { variant: "success" });
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) return <LoadingState minHeight={400} />;
  if (error || !order) return <EmptyState title="سفارش یافت نشد" />;

  return (
    <Box>
      <AdminPageHeader title={`سفارش #${order._id.slice(-8)}`} description={formatDateTime(order.createdAt)} />

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Paper variant="outlined" sx={{ p: 2.5 }}>
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
              اقلام سفارش
            </Typography>
            <Stack spacing={2} divider={<Divider />}>
              {items.map((item, idx) => (
                <Stack direction="row" spacing={2} key={idx}>
                  <Box sx={{ width: 56, height: 56, borderRadius: 2, overflow: "hidden", bgcolor: "background.default", flexShrink: 0 }}>
                    {item.product?.images?.[0] && (
                      <Box component="img" src={assetUrl(item.product.images[0])} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    )}
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="body2" fontWeight={700}>
                      {item.product?.title || "محصول حذف شده"}
                    </Typography>
                    {item.variant?.variantId?.value && (
                      <Typography variant="caption" color="text.secondary">
                        {item.variant.variantId.type === "color" ? "رنگ" : "سایز"}: {item.variant.variantId.value} · تعداد: {item.quantity}
                      </Typography>
                    )}
                  </Box>
                  {item.variant && <Typography fontWeight={700}>{formatPrice(item.variant.priceAfterDiscount * item.quantity)}</Typography>}
                </Stack>
              ))}
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Stack spacing={3}>
            <Paper variant="outlined" sx={{ p: 2.5 }}>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
                وضعیت سفارش
              </Typography>
              <Select fullWidth size="small" value={order.status} onChange={(e) => handleStatusChange(e.target.value)} disabled={updatingStatus}>
                {STATUS_OPTIONS.map((s) => (
                  <MenuItem key={s} value={s}>
                    {orderStatusLabel(s)}
                  </MenuItem>
                ))}
              </Select>
              {order.refId && (
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>
                  کد پیگیری بانک: <span dir="ltr">{order.refId}</span>
                </Typography>
              )}
            </Paper>

            <Paper variant="outlined" sx={{ p: 2.5 }}>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
                مشتری
              </Typography>
              <Typography variant="body2">{order.userId?.fullName || "-"}</Typography>
              <Typography variant="body2" color="text.secondary" dir="ltr">
                {order.userId?.phoneNumber}
              </Typography>
            </Paper>

            <Paper variant="outlined" sx={{ p: 2.5 }}>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
                خلاصه پرداخت
              </Typography>
              <Stack spacing={1.25}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">جمع کل</Typography>
                  <Typography variant="body2">{formatPrice(order.totalPrice)}</Typography>
                </Stack>
                <Divider />
                <Stack direction="row" justifyContent="space-between">
                  <Typography fontWeight={700}>مبلغ پرداخت‌شده</Typography>
                  <Typography fontWeight={800} color="primary.main">
                    {formatPrice(order.totalPriceAfterDiscount)}
                  </Typography>
                </Stack>
              </Stack>
            </Paper>

            {order.address && (
              <Paper variant="outlined" sx={{ p: 2.5 }}>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
                  آدرس تحویل
                </Typography>
                <Typography variant="body2">
                  {order.address.province}، {order.address.city}، {order.address.description}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  گیرنده: {order.address.receiverFullName} - {order.address.receiverPhoneNumber}
                </Typography>
              </Paper>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};

export default OrderDetailAdmin;
