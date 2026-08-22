import { useEffect, useState } from "react";
import { Container, Typography } from "@mui/material";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import * as userService from "../api/services/userService";
import { useAuth } from "../context/AuthContext";
import ProductGrid from "../components/product/ProductGrid";
import EmptyState from "../components/common/EmptyState";

const POPULATE =
  "favoriteProductIds.defaultProductVariantId.variantId,favoriteProductIds.categoryId,favoriteProductIds.brandId";

const Favorites = () => {
  const { user, isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !user?._id) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    userService
      .getUser(user._id, { populate: POPULATE })
      .then((res) => {
        if (!cancelled) setProducts(res.data?.[0]?.favoriteProductIds || []);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?._id]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={800} sx={{ mb: 3 }}>
        علاقه‌مندی‌های من
      </Typography>
      {!isAuthenticated ? (
        <EmptyState
          icon={<FavoriteBorderRoundedIcon sx={{ fontSize: 56 }} />}
          title="ابتدا وارد حساب کاربری خود شوید"
        />
      ) : (
        <ProductGrid
          products={products}
          loading={loading}
          emptyTitle="هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید"
        />
      )}
    </Container>
  );
};

export default Favorites;
