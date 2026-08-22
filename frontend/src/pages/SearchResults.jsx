import { useEffect, useState } from "react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import { Box, Container, Grid, Stack, Typography } from "@mui/material";
import { search } from "../api/services/searchService";
import { assetUrl } from "../api/axiosClient";
import ProductGrid from "../components/product/ProductGrid";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";

const SimpleCard = ({ to, image, title }) => (
  <Stack
    component={RouterLink}
    to={to}
    direction="row"
    spacing={1.5}
    alignItems="center"
    sx={{
      textDecoration: "none",
      color: "text.primary",
      p: 1.5,
      border: "1px solid",
      borderColor: "divider",
      borderRadius: 3,
    }}
  >
    <Box sx={{ width: 44, height: 44, borderRadius: 2, overflow: "hidden", bgcolor: "background.default", flexShrink: 0 }}>
      {image && <Box component="img" src={assetUrl(image)} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />}
    </Box>
    <Typography variant="body2" fontWeight={600} noWrap>
      {title}
    </Typography>
  </Stack>
);

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!q) {
      setResult(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    search(q)
      .then((res) => setResult(res.data))
      .catch(() => setResult({ products: [], categories: [], brands: [] }))
      .finally(() => setLoading(false));
  }, [q]);

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={800} sx={{ mb: 3 }}>
        نتایج جستجو برای «{q}»
      </Typography>

      {loading ? (
        <LoadingState />
      ) : !result || (!result.products?.length && !result.categories?.length && !result.brands?.length) ? (
        <EmptyState icon={<SearchRoundedIcon sx={{ fontSize: 56 }} />} title="نتیجه‌ای یافت نشد" />
      ) : (
        <Stack spacing={4}>
          {result.categories?.length > 0 && (
            <Box>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
                دسته‌بندی‌ها
              </Typography>
              <Grid container spacing={1.5}>
                {result.categories.map((c) => (
                  <Grid item xs={6} sm={4} md={3} key={c._id}>
                    <SimpleCard to={`/products?categoryId=${c._id}`} image={c.image} title={c.title} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
          {result.brands?.length > 0 && (
            <Box>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
                برندها
              </Typography>
              <Grid container spacing={1.5}>
                {result.brands.map((b) => (
                  <Grid item xs={6} sm={4} md={3} key={b._id}>
                    <SimpleCard to={`/products?brandId=${b._id}`} image={b.image} title={b.title} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
          {result.products?.length > 0 && (
            <Box>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
                محصولات
              </Typography>
              <ProductGrid products={result.products} />
            </Box>
          )}
        </Stack>
      )}
    </Container>
  );
};

export default SearchResults;
