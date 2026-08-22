import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Chip, MenuItem, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from "@mui/material";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AppPagination from "../../components/common/AppPagination";
import LoadingState from "../../components/common/LoadingState";
import EmptyState from "../../components/common/EmptyState";
import { getAllOrders } from "../../api/services/orderService";
import { formatDateTime, formatPrice, orderStatusColor, orderStatusLabel } from "../../utils/format";

const LIMIT = 10;

const OrdersAdmin = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllOrders({ page, limit: LIMIT, status: status || undefined, sort: "-createdAt" });
      setRows(res.data || []);
      setCount(res.count || 0);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Box>
      <AdminPageHeader title="سفارش‌ها" description="مدیریت سفارش‌های ثبت‌شده در فروشگاه" />

      <TextField
        size="small"
        select
        label="وضعیت"
        value={status}
        onChange={(e) => {
          setStatus(e.target.value);
          setPage(1);
        }}
        sx={{ mb: 2, minWidth: 200 }}
      >
        <MenuItem value="">همه</MenuItem>
        <MenuItem value="pending">در انتظار پرداخت</MenuItem>
        <MenuItem value="success">پرداخت موفق</MenuItem>
        <MenuItem value="failed">پرداخت ناموفق</MenuItem>
      </TextField>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <EmptyState
          title="سرویس سفارش‌ها در دسترس نیست"
          description="فایل backend-patch/Order.js را طبق راهنما به بک‌اند اضافه کنید."
        />
      ) : rows.length === 0 ? (
        <EmptyState title="سفارشی یافت نشد" />
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>شناسه سفارش</TableCell>
                <TableCell>مشتری</TableCell>
                <TableCell>تاریخ</TableCell>
                <TableCell>مبلغ</TableCell>
                <TableCell>وضعیت</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow
                  key={row._id}
                  hover
                  onClick={() => navigate(`/admin/orders/${row._id}`)}
                  sx={{ cursor: "pointer" }}
                >
                  <TableCell sx={{ fontFamily: "monospace" }}>#{row._id.slice(-8)}</TableCell>
                  <TableCell>
                    <Typography variant="body2">{row.userId?.fullName || "-"}</Typography>
                    <Typography variant="caption" color="text.secondary" dir="ltr">
                      {row.userId?.phoneNumber}
                    </Typography>
                  </TableCell>
                  <TableCell>{formatDateTime(row.createdAt)}</TableCell>
                  <TableCell>{formatPrice(row.totalPriceAfterDiscount)}</TableCell>
                  <TableCell>
                    <Chip size="small" label={orderStatusLabel(row.status)} color={orderStatusColor(row.status)} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <AppPagination count={count} limit={LIMIT} page={page} onChange={setPage} />
    </Box>
  );
};

export default OrdersAdmin;
