import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Container, Stack, Typography } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import HeroSlider from "../components/product/HeroSlider";
import ProductGrid from "../components/product/ProductGrid";
import CategoryCard from "../components/product/CategoryCard";
import BrandCard from "../components/product/BrandCard";
import LoadingState from "../components/common/LoadingState";
import sliderService from "../api/services/sliderService";
import categoryService from "../api/services/categoryService";
import brandService from "../api/services/brandService";
import productService from "../api/services/productService";

const Section = ({ title, viewAllTo, children }) => (
  <Box sx={{ mt: 6 }}>
    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2.5 }}>
      <Stack direction="row" alignItems="center" spacing={1.25}>
        <Box sx={{ width: 5, height: 22, borderRadius: 4, bgcolor: "primary.main" }} />
        <Typography variant="h6" fontWeight={800}>
          {title}
        </Typography>
      </Stack>
      {viewAllTo && (
        <Button
          component={RouterLink}
          to={viewAllTo}
          size="small"
          endIcon={<ArrowBackRoundedIcon />}
          sx={{ color: "text.secondary", fontWeight: 600, "&:hover": { color: "primary.main" } }}
        >
          مشاهده همه
        </Button>
      )}
    </Stack>
    {children}
  </Box>
);

const Home = () => {
  const [slides, setSlides] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [latestProducts, setLatestProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [slidersRes, categoriesRes, brandsRes, latestRes, bestRes] = await Promise.all([
          sliderService.getAll({ limit: 6 }),
          categoryService.getAll({ limit: 12 }),
          brandService.getAll({ limit: 12 }),
          productService.getAll({ limit: 8, sort: "-createdAt" }),
          productService.getAll({ limit: 8, sort: "-boughtCount" }),
        ]);
        if (cancelled) return;
        setSlides(slidersRes.data || []);
        setCategories(categoriesRes.data || []);
        setBrands(brandsRes.data || []);
        setLatestProducts(latestRes.data || []);
        setBestSellers(bestRes.data || []);
      } catch {
        // backend unreachable or request failed — sections simply stay empty
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <LoadingState label="در حال بارگذاری فروشگاه..." minHeight={400} />;

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <HeroSlider slides={slides} />

      {categories.length > 0 && (
        <Section title="دسته‌بندی‌ها" viewAllTo="/products">
          <Stack direction="row" spacing={2} sx={{ overflowX: "auto", pb: 1 }}>
            {categories.map((c) => (
              <CategoryCard key={c._id} category={c} />
            ))}
          </Stack>
        </Section>
      )}

      <Section title="جدیدترین محصولات" viewAllTo="/products?sort=-createdAt">
        <ProductGrid products={latestProducts} />
      </Section>

      {brands.length > 0 && (
        <Section title="برندهای ما" viewAllTo="/products">
          <Stack direction="row" spacing={2} sx={{ overflowX: "auto", pb: 1 }}>
            {brands.map((b) => (
              <BrandCard key={b._id} brand={b} />
            ))}
          </Stack>
        </Section>
      )}

      <Section title="پرفروش‌ترین‌ها" viewAllTo="/products?sort=-boughtCount">
        <ProductGrid products={bestSellers} />
      </Section>
    </Container>
  );
};

export default Home;
