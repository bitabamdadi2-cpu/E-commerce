import { useEffect, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  AppBar,
  Badge,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ShoppingCartRoundedIcon from "@mui/icons-material/ShoppingCartRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import SearchBox from "../components/common/SearchBox";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import categoryService from "../api/services/categoryService";

const APP_NAME = import.meta.env.VITE_APP_NAME || "ویترین";

const iconButtonSx = {
  color: "text.primary",
  "&:hover": { bgcolor: "action.hover" },
};

const Header = () => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { itemsCount } = useCart();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountAnchor, setAccountAnchor] = useState(null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    categoryService
      .getAll({ limit: 12, sort: "-createdAt" })
      .then((res) => setCategories((res.data || []).filter((c) => !c.supCategoryId)))
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    setAccountAnchor(null);
    navigate("/");
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: { xs: 1, md: 2.5 }, py: 1.25, minHeight: "auto !important" }}>
            <IconButton sx={{ display: { md: "none" }, ...iconButtonSx }} onClick={() => setDrawerOpen(true)}>
              <MenuRoundedIcon />
            </IconButton>

            <Typography
              component={RouterLink}
              to="/"
              variant="h6"
              fontWeight={800}
              sx={{
                textDecoration: "none",
                whiteSpace: "nowrap",
                letterSpacing: -0.5,
                backgroundImage: (t) => `linear-gradient(90deg, ${t.palette.primary.main}, ${t.palette.primary.dark})`,
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                color: "transparent",
              }}
            >
              {APP_NAME}
            </Typography>

            <Box sx={{ flexGrow: 1, display: { xs: "none", md: "block" }, maxWidth: 480, mx: "auto" }}>
              <SearchBox fullWidth />
            </Box>

            <Box sx={{ flexGrow: 1, display: { md: "none" } }} />

            <Stack direction="row" spacing={0.5} alignItems="center">
              <IconButton sx={{ display: { md: "none" }, ...iconButtonSx }} onClick={() => setSearchOpen((s) => !s)}>
                <SearchRoundedIcon />
              </IconButton>
              {isAdmin && (
                <Button
                  component={RouterLink}
                  to="/admin"
                  startIcon={<DashboardRoundedIcon />}
                  size="small"
                  sx={{ display: { xs: "none", sm: "inline-flex" }, color: "text.primary" }}
                >
                  پنل ادمین
                </Button>
              )}
              <IconButton component={RouterLink} to="/favorites" sx={iconButtonSx}>
                <FavoriteBorderRoundedIcon />
              </IconButton>
              <IconButton component={RouterLink} to="/cart" sx={iconButtonSx}>
                <Badge badgeContent={itemsCount} color="secondary">
                  <ShoppingCartRoundedIcon />
                </Badge>
              </IconButton>
              <IconButton onClick={(e) => setAccountAnchor(e.currentTarget)} sx={iconButtonSx}>
                <PersonRoundedIcon />
              </IconButton>
            </Stack>
          </Toolbar>

          {searchOpen && (
            <Box sx={{ display: { md: "none" }, pb: 1.5 }}>
              <SearchBox fullWidth onSubmit={() => setSearchOpen(false)} />
            </Box>
          )}

          <Stack
            direction="row"
            spacing={0.75}
            sx={{ display: { xs: "none", md: "flex" }, pb: 1.25, overflowX: "auto" }}
          >
            <Button
              component={RouterLink}
              to="/products"
              size="small"
              sx={{
                fontWeight: 700,
                color: "text.primary",
                borderRadius: 6,
                px: 1.5,
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              همه محصولات
            </Button>
            {categories.map((c) => (
              <Button
                key={c._id}
                component={RouterLink}
                to={`/products?categoryId=${c._id}`}
                size="small"
                sx={{
                  whiteSpace: "nowrap",
                  color: "text.secondary",
                  fontWeight: 600,
                  borderRadius: 6,
                  px: 1.5,
                  "&:hover": { bgcolor: "action.hover", color: "text.primary" },
                }}
              >
                {c.title}
              </Button>
            ))}
          </Stack>
        </Container>
      </AppBar>

      <Menu
        anchorEl={accountAnchor}
        open={Boolean(accountAnchor)}
        onClose={() => setAccountAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        PaperProps={{ sx: { mt: 1, minWidth: 220, borderRadius: 3 } }}
      >
        {isAuthenticated
          ? [
              <MenuItem key="name" disabled sx={{ opacity: "1 !important" }}>
                <Typography variant="body2" fontWeight={700}>
                  {user?.fullName || user?.phoneNumber}
                </Typography>
              </MenuItem>,
              <Divider key="d1" />,
              <MenuItem key="profile" component={RouterLink} to="/profile" onClick={() => setAccountAnchor(null)}>
                <ListItemIcon><PersonRoundedIcon fontSize="small" /></ListItemIcon>
                پروفایل من
              </MenuItem>,
              <MenuItem key="orders" component={RouterLink} to="/orders" onClick={() => setAccountAnchor(null)}>
                <ListItemIcon><ReceiptLongRoundedIcon fontSize="small" /></ListItemIcon>
                سفارش‌های من
              </MenuItem>,
              <MenuItem key="addresses" component={RouterLink} to="/addresses" onClick={() => setAccountAnchor(null)}>
                <ListItemIcon><LocationOnRoundedIcon fontSize="small" /></ListItemIcon>
                آدرس‌های من
              </MenuItem>,
              <MenuItem key="favorites" component={RouterLink} to="/favorites" onClick={() => setAccountAnchor(null)}>
                <ListItemIcon><FavoriteBorderRoundedIcon fontSize="small" /></ListItemIcon>
                علاقه‌مندی‌ها
              </MenuItem>,
              <Divider key="d2" />,
              <MenuItem key="logout" onClick={handleLogout} sx={{ color: "error.main" }}>
                <ListItemIcon><LogoutRoundedIcon fontSize="small" color="error" /></ListItemIcon>
                خروج از حساب
              </MenuItem>,
            ]
          : [
              <MenuItem key="login" component={RouterLink} to="/login" onClick={() => setAccountAnchor(null)}>
                ورود / ثبت‌نام
              </MenuItem>,
            ]}
      </Menu>

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 260 }} role="presentation" onClick={() => setDrawerOpen(false)}>
          <Typography variant="h6" fontWeight={800} color="primary.main" sx={{ p: 2 }}>
            {APP_NAME}
          </Typography>
          <Divider />
          <List>
            <ListItemButton component={RouterLink} to="/products">
              <ListItemIcon><StorefrontRoundedIcon /></ListItemIcon>
              <ListItemText primary="همه محصولات" />
            </ListItemButton>
            {categories.map((c) => (
              <ListItemButton key={c._id} component={RouterLink} to={`/products?categoryId=${c._id}`}>
                <ListItemIcon><CategoryRoundedIcon /></ListItemIcon>
                <ListItemText primary={c.title} />
              </ListItemButton>
            ))}
            <Divider sx={{ my: 1 }} />
            {isAdmin && (
              <ListItemButton component={RouterLink} to="/admin">
                <ListItemIcon><DashboardRoundedIcon /></ListItemIcon>
                <ListItemText primary="پنل ادمین" />
              </ListItemButton>
            )}
          </List>
        </Box>
      </Drawer>
    </>
  );
};

export default Header;
