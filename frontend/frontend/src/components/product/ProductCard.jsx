import { useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import ShoppingCartRoundedIcon from "@mui/icons-material/ShoppingCartRounded";
import { assetUrl } from "../../api/axiosClient";
import PriceTag from "../common/PriceTag";
import RatingStars from "../common/RatingStars";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import productService from "../../api/services/productService";
import { useSnackbar } from "notistack";

const ProductCard = ({ product, onFavoriteChange }) => {
  const { user, isAuthenticated, refreshUser } = useAuth();
  const { addItem, busyVariantId } = useCart();
  const { enqueueSnackbar } = useSnackbar();
  const [favLoading, setFavLoading] = useState(false);

  const variant = product.defaultProductVariantId;
  const image = product.images?.[0];
  const isFavorite = useMemo(
    () => user?.favoriteProductIds?.some((id) => id === product._id || id?._id === product._id),
    [user, product._id],
  );
  const outOfStock = variant && variant.quantity <= 0;

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      enqueueSnackbar("برای افزودن به علاقه‌مندی‌ها وارد شوید", { variant: "warning" });
      return;
    }
    setFavLoading(true);
    try {
      await productService.toggleFavorite(product._id);
      await refreshUser();
      onFavoriteChange?.();
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setFavLoading(false);
    }
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!variant?._id) return;
    addItem(product._id, variant._id);
  };

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: "box-shadow .2s, transform .2s",
        "&:hover": { boxShadow: 6, transform: "translateY(-3px)" },
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/products/${product._id}`}
        sx={{ display: "flex", flexDirection: "column", alignItems: "stretch", height: "100%" }}
      >
        <Box sx={{ position: "relative", width: "100%", aspectRatio: "1 / 1", bgcolor: "grey.50" }}>
          {image ? (
            <Box
              component="img"
              src={assetUrl(image)}
              alt={product.title}
              loading="lazy"
              sx={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <Box
              sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "text.disabled",
              }}
            >
              بدون تصویر
            </Box>
          )}
          {variant?.discountPercent > 0 && (
            <Chip
              label={`${variant.discountPercent}%-`}
              color="error"
              size="small"
              sx={{ position: "absolute", top: 10, right: 10, fontWeight: 700 }}
            />
          )}
          {outOfStock && (
            <Chip
              label="ناموجود"
              size="small"
              sx={{ position: "absolute", top: 10, left: 10, bgcolor: "grey.800", color: "#fff" }}
            />
          )}
          <IconButton
            onClick={handleFavorite}
            disabled={favLoading}
            size="small"
            sx={{
              position: "absolute",
              bottom: 10,
              left: 10,
              bgcolor: "rgba(255,255,255,0.9)",
              "&:hover": { bgcolor: "#fff" },
            }}
          >
            {isFavorite ? (
              <FavoriteRoundedIcon fontSize="small" color="error" />
            ) : (
              <FavoriteBorderRoundedIcon fontSize="small" />
            )}
          </IconButton>
        </Box>
        <CardContent sx={{ flexGrow: 1, width: "100%", pb: "12px !important" }}>
          <Typography
            variant="body2"
            fontWeight={600}
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: 40,
            }}
          >
            {product.title}
          </Typography>
          <Box sx={{ mt: 0.5 }}>
            <RatingStars value={product.avgRating} count={product.ratingCount} size="small" />
          </Box>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ mt: 1 }}
          >
            {variant ? (
              <PriceTag
                price={variant.price}
                priceAfterDiscount={variant.priceAfterDiscount}
                discountPercent={variant.discountPercent}
              />
            ) : (
              <Typography variant="body2" color="text.secondary">
                ناموجود
              </Typography>
            )}
            {variant && !outOfStock && (
              <IconButton
                color="primary"
                size="small"
                onClick={handleAddToCart}
                disabled={busyVariantId === variant._id}
                sx={{ bgcolor: "primary.main", color: "#fff", "&:hover": { bgcolor: "primary.dark" } }}
              >
                <ShoppingCartRoundedIcon fontSize="small" />
              </IconButton>
            )}
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

export default ProductCard;
