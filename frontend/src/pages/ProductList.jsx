import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Box,
  Chip,
  Container,
  Drawer,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ProductGrid from "../components/product/ProductGrid";
import AppPagination from "../components/common/AppPagination";
import productService from "../api/services/productService";
import categoryService from "../api/services/categoryService";
import brandService from "../api/services/brandService";

const LIMIT = 12;

const SORT_OPTIONS = [
  { value: "-createdAt", label: "جدیدترین" },
  { value: "-boughtCount", label: "پرفروش‌ترین" },
  { value: "-avgRating", label: "بیشترین امتیاز" },
];

const ProductList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const categoryId = searchParams.get("categoryId") || "";
  const brandId = searchParams.get("brandId") || "";
  const search = searchParams.get("search") || "";
  const sort = searchParams.get("sort") || "-createdAt";
  const page = Number(searchParams.get("page") || 1);

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    categoryService
      .getAll({ limit: 100 })
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
    brandService
      .getAll({ limit: 100 })
      .then((res) => setBrands(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await productService.getAll({
          categoryId: categoryId || undefined,
          brandId: brandId || undefined,
          search: search || undefined,
          sort,
          page,
          limit: LIMIT,
        });
        if (cancelled) return;
        setProducts(res.data || []);
        setCount(res.count || 0);
      } catch {
        if (!cancelled) {
          setProducts([]);
          setCount(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [categoryId, brandId, search, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setSearchParams(next);
  };

  const activeCategoryTitle = useMemo(
    () => categories.find((c) => c._id === categoryId)?.title,
    [categories, categoryId],
  );
  const activeBrandTitle = useMemo(() => brands.find((b) => b._id === brandId)?.title, [brands, brandId]);

  const FiltersPanel = (
    <Stack spacing={3} sx={{ width: { xs: 260, md: "auto" } }}>
      <Box>
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
          دسته‌بندی
        </Typography>
        <Stack spacing={0.5}>
          <Chip
            label="همه"
            size="small"
            onClick={() => updateParam("categoryId", "")}
            color={!categoryId ? "primary" : "default"}
            variant={!categoryId ? "filled" : "outlined"}
            sx={{ justifyContent: "flex-start", width: "fit-content" }}
          />
          {categories.map((c) => (
            <Chip
              key={c._id}
              label={c.title}
              size="small"
              onClick={() => updateParam("categoryId", c._id)}
              color={categoryId === c._id ? "primary" : "default"}
              variant={categoryId === c._id ? "filled" : "outlined"}
              sx={{ justifyContent: "flex-start", width: "fit-content" }}
            />
          ))}
        </Stack>
      </Box>
      <Box>
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
          برند
        </Typography>
        <Stack spacing={0.5}>
          <Chip
            label="همه"
            size="small"
            onClick={() => updateParam("brandId", "")}
            color={!brandId ? "primary" : "default"}
            variant={!brandId ? "filled" : "outlined"}
            sx={{ justifyContent: "flex-start", width: "fit-content" }}
          />
          {brands.map((b) => (
            <Chip
              key={b._id}
              label={b.title}
              size="small"
              onClick={() => updateParam("brandId", b._id)}
              color={brandId === b._id ? "primary" : "default"}
              variant={brandId === b._id ? "filled" : "outlined"}
              sx={{ justifyContent: "flex-start", width: "fit-content" }}
            />
          ))}
        </Stack>
      </Box>
    </Stack>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={800} sx={{ mb: 0.5 }}>
        {activeCategoryTitle || activeBrandTitle || "همه محصولات"}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {count} محصول
      </Typography>

      <Grid container spacing={3}>
        <Grid item md={2.5} sx={{ display: { xs: "none", md: "block" } }}>
          <Paper elevation={0} sx={{ p: 2, border: "1px solid", borderColor: "divider" }}>
            {FiltersPanel}
          </Paper>
        </Grid>

        <Grid item xs={12} md={9.5}>
          <Stack direction="row" spacing={1.5} sx={{ mb: 2 }} alignItems="center">
            <IconButton
              onClick={() => setFiltersOpen(true)}
              sx={{ display: { md: "none" }, border: "1px solid", borderColor: "divider" }}
            >
              <TuneRoundedIcon fontSize="small" />
            </IconButton>
            <TextField
              size="small"
              placeholder="جستجو در محصولات..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && updateParam("search", searchInput)}
              sx={{ flexGrow: 1 }}
            />
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>مرتب‌سازی</InputLabel>
              <Select
                label="مرتب‌سازی"
                value={sort}
                onChange={(e) => updateParam("sort", e.target.value)}
              >
                {SORT_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          <ProductGrid products={products} loading={loading} />
          <AppPagination
            count={count}
            limit={LIMIT}
            page={page}
            onChange={(p) => updateParam("page", String(p))}
          />
        </Grid>
      </Grid>

      <Drawer anchor="right" open={filtersOpen} onClose={() => setFiltersOpen(false)}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: 2 }}>
          <Typography fontWeight={700}>فیلترها</Typography>
          <IconButton onClick={() => setFiltersOpen(false)}>
            <CloseRoundedIcon />
          </IconButton>
        </Stack>
        <Box sx={{ p: 2, pt: 0 }}>{FiltersPanel}</Box>
      </Drawer>
    </Container>
  );
};

export default ProductList;
