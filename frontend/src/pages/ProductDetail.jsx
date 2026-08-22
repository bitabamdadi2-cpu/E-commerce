import { useCallback, useEffect, useMemo, useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import ShoppingCartRoundedIcon from "@mui/icons-material/ShoppingCartRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import { useSnackbar } from "notistack";
import { assetUrl } from "../api/axiosClient";
import productService from "../api/services/productService";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import PriceTag from "../components/common/PriceTag";
import RatingStars from "../components/common/RatingStars";
import VariantSelector from "../components/product/VariantSelector";
import ProductComments from "../components/product/ProductComments";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const ProductDetail = () => {
  const { id } = useParams();
  const { isAuthenticated, refreshUser, user } = useAuth();
  const { addItem, busyVariantId } = useCart();
  const { enqueueSnackbar } = useSnackbar();

  const [product, setProduct] = useState(null);
  const [meta, setMeta] = useState({ isFavorite: false, isBought: false, isRated: false });
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState(0);
  const [favLoading, setFavLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productService.getOne(id, { populate: "productVariantIds" });
      const p = res.data?.[0];
      setProduct(p || null);
      setMeta({ isFavorite: res.isFavorite, isBought: res.isBought, isRated: res.isRated });
      const firstAvailable =
        p?.productVariantIds?.find((v) => v._id === p.defaultProductVariantId) ||
        p?.productVariantIds?.[0];
      setSelectedVariant(firstAvailable || null);
      setQty(1);
      setActiveImage(0);
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
    window.scrollTo({ top: 0 });
  }, [load]);

  const isFavorite = useMemo(
    () =>
      user?.favoriteProductIds?.some((f) => f === id || f?._id === id) ?? meta.isFavorite,
    [user, id, meta.isFavorite],
  );

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      enqueueSnackbar("برای افزودن به علاقه‌مندی‌ها وارد شوید", { variant: "warning" });
      return;
    }
    setFavLoading(true);
    try {
      await productService.toggleFavorite(id);
      await refreshUser();
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setFavLoading(false);
    }
  };

  if (loading) return <LoadingState label="در حال بارگذاری محصول..." minHeight={480} />;
  if (!product)
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <EmptyState title="محصول یافت نشد" description="این محصول ممکن است حذف یا غیرفعال شده باشد." />
      </Container>
    );

  const outOfStock = !selectedVariant || selectedVariant.quantity <= 0;

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Box
            sx={{
              width: "100%",
              aspectRatio: "1 / 1",
              borderRadius: 2,
              overflow: "hidden",
              bgcolor: "grey.50",
              border: "1px solid",
              borderColor: "divider",
              mb: 1.5,
            }}
          >
            {product.images?.[activeImage] ? (
              <Box
                component="img"
                src={assetUrl(product.images[activeImage])}
                alt={product.title}
                sx={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <Box sx={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "text.disabled" }}>
                بدون تصویر
              </Box>
            )}
          </Box>
          {product.images?.length > 1 && (
            <Stack direction="row" spacing={1}>
              {product.images.map((img, idx) => (
                <Box
                  key={img + idx}
                  onClick={() => setActiveImage(idx)}
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: 2,
                    overflow: "hidden",
                    cursor: "pointer",
                    border: idx === activeImage ? "2px solid" : "1px solid",
                    borderColor: idx === activeImage ? "primary.main" : "divider",
                  }}
                >
                  <Box component="img" src={assetUrl(img)} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </Box>
              ))}
            </Stack>
          )}
        </Grid>

        <Grid item xs={12} md={6}>
          <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
            {product.brandId?.title && (
              <Chip
                size="small"
                label={product.brandId.title}
                component={RouterLink}
                to={`/products?brandId=${product.brandId._id}`}
                clickable
              />
            )}
            {product.categoryId?.title && (
              <Chip
                size="small"
                variant="outlined"
                label={product.categoryId.title}
                component={RouterLink}
                to={`/products?categoryId=${product.categoryId._id}`}
                clickable
              />
            )}
          </Stack>

          <Typography variant="h5" fontWeight={800} sx={{ mb: 1 }}>
            {product.title}
          </Typography>

          <RatingStars value={product.avgRating} count={product.ratingCount} />

          <Divider sx={{ my: 2 }} />

          {selectedVariant ? (
            <PriceTag
              price={selectedVariant.price}
              priceAfterDiscount={selectedVariant.priceAfterDiscount}
              discountPercent={selectedVariant.discountPercent}
              size="large"
            />
          ) : (
            <Typography color="text.secondary">این محصول در حال حاضر موجود نیست</Typography>
          )}

          {product.productVariantIds?.length > 0 && (
            <Box sx={{ mt: 3 }}>
              <VariantSelector
                variants={product.productVariantIds}
                selectedId={selectedVariant?._id}
                onSelect={(v) => {
                  setSelectedVariant(v);
                  setQty(1);
                }}
              />
            </Box>
          )}

          {selectedVariant && (
            <Typography variant="caption" color={outOfStock ? "error.main" : "success.main"} sx={{ display: "block", mt: 1.5 }}>
              {outOfStock ? "ناموجود" : `${selectedVariant.quantity} عدد موجود در انبار`}
            </Typography>
          )}

          <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 3 }}>
            <Paper
              variant="outlined"
              sx={{ display: "flex", alignItems: "center", borderRadius: 3 }}
            >
              <IconButton
                size="small"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
              >
                <RemoveRoundedIcon fontSize="small" />
              </IconButton>
              <Typography sx={{ px: 1.5, minWidth: 24, textAlign: "center" }}>{qty}</Typography>
              <IconButton
                size="small"
                onClick={() => setQty((q) => Math.min(selectedVariant?.quantity || 1, q + 1))}
                disabled={!selectedVariant || qty >= selectedVariant.quantity}
              >
                <AddRoundedIcon fontSize="small" />
              </IconButton>
            </Paper>

            <Button
              variant="contained"
              size="large"
              startIcon={<ShoppingCartRoundedIcon />}
              disabled={outOfStock || busyVariantId === selectedVariant?._id}
              onClick={async () => {
                for (let i = 0; i < qty; i++) {
                  // eslint-disable-next-line no-await-in-loop
                  await addItem(product._id, selectedVariant._id);
                }
              }}
              sx={{ flexGrow: 1 }}
            >
              افزودن به سبد خرید
            </Button>

            <IconButton
              onClick={handleFavorite}
              disabled={favLoading}
              sx={{ border: "1px solid", borderColor: "divider" }}
            >
              {isFavorite ? <FavoriteRoundedIcon color="error" /> : <FavoriteBorderRoundedIcon />}
            </IconButton>
          </Stack>
        </Grid>
      </Grid>

      <Box sx={{ mt: 5 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="توضیحات" />
          <Tab label="مشخصات فنی" />
          <Tab label={`نظرات (${product.ratingCount || 0})`} />
        </Tabs>
        <Divider />
        <Box sx={{ py: 3 }}>
          {tab === 0 && (
            <Typography variant="body2" sx={{ whiteSpace: "pre-line", lineHeight: 2 }}>
              {product.description}
            </Typography>
          )}
          {tab === 1 &&
            (product.information?.length ? (
              <Grid container spacing={1.5}>
                {product.information.map((info) => (
                  <Grid item xs={12} sm={6} key={info.key}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      sx={{ p: 1.5, borderRadius: 2, bgcolor: "background.default" }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        {info.key}
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {info.value}
                      </Typography>
                    </Stack>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Typography color="text.secondary">مشخصات فنی ثبت نشده است.</Typography>
            ))}
          {tab === 2 && (
            <ProductComments productId={product._id} canReview={meta.isBought} alreadyRated={meta.isRated} />
          )}
        </Box>
      </Box>
    </Container>
  );
};

export default ProductDetail;
