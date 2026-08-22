import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Chip, Container, Paper, Stack, Typography } from "@mui/material";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { getAllOrders } from "../api/services/orderService";
import { formatDateTime, formatPrice, orderStatusColor, orderStatusLabel } from "../utils/format";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";

const OrdersList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    getAllOrders({ sort: "-createdAt", limit: 50 })
      .then((res) => setOrders(res.data || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={800} sx={{ mb: 3 }}>
        سفارش‌های من
      </Typography>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <EmptyState
          title="سرویس سفارش‌ها در دسترس نیست"
          description="به نظر می‌رسد روت /api/orders هنوز در بک‌اند فعال نشده. فایل backend-patch/Order.js را طبق راهنما نصب کنید."
        />
      ) : orders.length === 0 ? (
        <EmptyState icon={<ReceiptLongRoundedIcon sx={{ fontSize: 56 }} />} title="هنوز سفارشی ثبت نکرده‌اید" />
      ) : (
        <Stack spacing={2}>
          {orders.map((order) => (
            <Paper
              key={order._id}
              component={RouterLink}
              to={`/orders/${order._id}`}
              variant="outlined"
              sx={{
                p: 2.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                textDecoration: "none",
                color: "text.primary",
                "&:hover": { borderColor: "primary.main" },
              }}
            >
              <Stack spacing={0.5}>
                <Typography variant="body2" fontWeight={700}>
                  سفارش #{order._id.slice(-8)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatDateTime(order.createdAt)} · {order.items?.length || 0} قلم کالا
                </Typography>
              </Stack>
              <Stack alignItems="flex-end" spacing={0.5}>
                <Typography fontWeight={800}>{formatPrice(order.totalPriceAfterDiscount)}</Typography>
                <Chip size="small" label={orderStatusLabel(order.status)} color={orderStatusColor(order.status)} />
              </Stack>
              <ArrowBackRoundedIcon sx={{ display: { xs: "none", sm: "block" }, color: "text.disabled" }} />
            </Paper>
          ))}
        </Stack>
      )}
    </Container>
  );
};

export default OrdersList;
