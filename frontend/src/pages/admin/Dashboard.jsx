import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Grid, Paper, Typography, Box } from "@mui/material";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import LocalOfferRoundedIcon from "@mui/icons-material/LocalOfferRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import productService from "../../api/services/productService";
import categoryService from "../../api/services/categoryService";
import brandService from "../../api/services/brandService";
import * as userService from "../../api/services/userService";
import * as commentService from "../../api/services/commentService";
import discountCodeService from "../../api/services/discountCodeService";
import { getAllOrders } from "../../api/services/orderService";
import AdminPageHeader from "../../components/admin/AdminPageHeader";

const StatCard = ({ icon, label, value, to, color = "primary" }) => (
  <Paper
    component={to ? RouterLink : "div"}
    to={to}
    variant="outlined"
    sx={{
      p: 2.5,
      display: "flex",
      alignItems: "center",
      gap: 2,
      textDecoration: "none",
      color: "text.primary",
      transition: "box-shadow .2s",
      "&:hover": { boxShadow: 3 },
    }}
  >
    <Box
      sx={{
        width: 48,
        height: 48,
        borderRadius: 2.5,
        bgcolor: `${color}.main`,
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {icon}
    </Box>
    <Box>
      <Typography variant="h5" fontWeight={800}>
        {value ?? "-"}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    </Box>
  </Paper>
);

const Dashboard = () => {
  const [stats, setStats] = useState({});
  const [ordersUnavailable, setOrdersUnavailable] = useState(false);

  useEffect(() => {
    const fetchCount = async (fn) => {
      try {
        const res = await fn({ limit: 1 });
        return res.count || 0;
      } catch {
        return null;
      }
    };
    (async () => {
      const [products, categories, brands, users, comments, discountCodes] = await Promise.all([
        fetchCount(productService.getAll),
        fetchCount(categoryService.getAll),
        fetchCount(brandService.getAll),
        fetchCount(userService.getAllUsers),
        fetchCount(commentService.getAllComments),
        fetchCount(discountCodeService.getAll),
      ]);
      let orders = null;
      try {
        const res = await getAllOrders({ limit: 1 });
        orders = res.count || 0;
      } catch {
        setOrdersUnavailable(true);
      }
      setStats({ products, categories, brands, users, comments, discountCodes, orders });
    })();
  }, []);

  return (
    <Box>
      <AdminPageHeader title="داشبورد" description="نمای کلی از وضعیت فروشگاه" />

      {ordersUnavailable && (
        <Paper variant="outlined" sx={{ p: 2, mb: 3, borderColor: "warning.main", bgcolor: "warning.50" }}>
          <Typography variant="body2" color="warning.dark">
            سرویس سفارش‌ها (/api/orders) در بک‌اند فعال نیست. طبق راهنمای پوشه backend-patch، فایل Order.js را اضافه کنید.
          </Typography>
        </Paper>
      )}

      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<Inventory2RoundedIcon />} label="محصولات" value={stats.products} to="/admin/products" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<ReceiptLongRoundedIcon />} label="سفارش‌ها" value={stats.orders} to="/admin/orders" color="secondary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<GroupRoundedIcon />} label="کاربران" value={stats.users} to="/admin/users" color="info" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<ChatBubbleOutlineRoundedIcon />} label="نظرات" value={stats.comments} to="/admin/comments" color="success" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<CategoryRoundedIcon />} label="دسته‌بندی‌ها" value={stats.categories} to="/admin/categories" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<StorefrontRoundedIcon />} label="برندها" value={stats.brands} to="/admin/brands" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<LocalOfferRoundedIcon />} label="کدهای تخفیف" value={stats.discountCodes} to="/admin/discount-codes" color="warning" />
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
