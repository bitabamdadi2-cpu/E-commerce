import { useState } from "react";
import { Link as RouterLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Stack,
  Chip,
} from "@mui/material";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import ViewCarouselRoundedIcon from "@mui/icons-material/ViewCarouselRounded";
import LocalOfferRoundedIcon from "@mui/icons-material/LocalOfferRounded";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { useAuth } from "../context/AuthContext";

const APP_NAME = import.meta.env.VITE_APP_NAME || "ویترین";
const DRAWER_WIDTH = 260;

const NAV_ITEMS = [
  { to: "/admin", label: "داشبورد", icon: <DashboardRoundedIcon />, exact: true },
  { to: "/admin/products", label: "محصولات", icon: <Inventory2RoundedIcon /> },
  { to: "/admin/product-variants", label: "تنوع محصولات", icon: <TuneRoundedIcon /> },
  { to: "/admin/categories", label: "دسته‌بندی‌ها", icon: <CategoryRoundedIcon /> },
  { to: "/admin/brands", label: "برندها", icon: <StorefrontRoundedIcon /> },
  { to: "/admin/variants", label: "ویژگی‌ها (رنگ/سایز)", icon: <TuneRoundedIcon /> },
  { to: "/admin/sliders", label: "اسلایدرها", icon: <ViewCarouselRoundedIcon /> },
  { to: "/admin/discount-codes", label: "کدهای تخفیف", icon: <LocalOfferRoundedIcon /> },
  { to: "/admin/comments", label: "نظرات", icon: <ChatBubbleOutlineRoundedIcon /> },
  { to: "/admin/orders", label: "سفارش‌ها", icon: <ReceiptLongRoundedIcon /> },
  { to: "/admin/users", label: "کاربران", icon: <GroupRoundedIcon /> },
];

const AdminLayout = () => {
  const { user, isSuperAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (item) =>
    item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to);

  const drawerContent = (
    <Box sx={{ width: DRAWER_WIDTH, display: "flex", flexDirection: "column", height: "100%" }}>
      <Box sx={{ p: 2.5 }}>
        <Typography variant="h6" fontWeight={800} color="primary.main">
          {APP_NAME}
        </Typography>
        <Chip
          size="small"
          label={isSuperAdmin ? "سوپر ادمین" : "ادمین"}
          color="primary"
          variant="outlined"
          sx={{ mt: 0.5 }}
        />
      </Box>
      <Divider />
      <List sx={{ flexGrow: 1, overflowY: "auto" }}>
        {NAV_ITEMS.map((item) => (
          <ListItemButton
            key={item.to}
            component={RouterLink}
            to={item.to}
            selected={isActive(item)}
            sx={{
              mx: 1,
              my: 0.25,
              borderRadius: 2,
              "&.Mui-selected": { bgcolor: "primary.main", color: "#fff", "& .MuiListItemIcon-root": { color: "#fff" } },
              "&.Mui-selected:hover": { bgcolor: "primary.dark" },
            }}
          >
            <ListItemIcon sx={{ minWidth: 38 }}>{item.icon}</ListItemIcon>
            <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }} primary={item.label} />
          </ListItemButton>
        ))}
      </List>
      <Divider />
      <List>
        <ListItemButton onClick={() => navigate("/")}>
          <ListItemIcon sx={{ minWidth: 38 }}>
            <ArrowBackRoundedIcon />
          </ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }} primary="بازگشت به فروشگاه" />
        </ListItemButton>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mr: { md: `${DRAWER_WIDTH}px` },
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Toolbar>
          <IconButton sx={{ display: { md: "none" } }} onClick={() => setMobileOpen(true)}>
            <MenuRoundedIcon />
          </IconButton>
          <Box sx={{ flexGrow: 1 }} />
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2" fontWeight={600}>
              {user?.fullName || user?.phoneNumber}
            </Typography>
          </Stack>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        anchor="right"
        sx={{
          display: { xs: "none", md: "block" },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": { width: DRAWER_WIDTH, boxSizing: "border-box", border: "none", borderLeft: "1px solid", borderColor: "divider" },
        }}
        open
      >
        {drawerContent}
      </Drawer>

      <Drawer
        variant="temporary"
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: "block", md: "none" }, "& .MuiDrawer-paper": { width: DRAWER_WIDTH } }}
      >
        {drawerContent}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, width: { md: `calc(100% - ${DRAWER_WIDTH}px)` }, p: { xs: 2, sm: 3 }, mt: 8 }}>
        <Outlet />
      </Box>
    </Box>
  );
};

export default AdminLayout;
