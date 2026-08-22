import { useCallback, useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import { useSnackbar } from "notistack";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AppPagination from "../../components/common/AppPagination";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import LoadingState from "../../components/common/LoadingState";
import EmptyState from "../../components/common/EmptyState";
import MultiImageUploader from "../../components/common/MultiImageUploader";
import { assetUrl } from "../../api/axiosClient";
import productService from "../../api/services/productService";
import categoryService from "../../api/services/categoryService";
import brandService from "../../api/services/brandService";
import productVariantService from "../../api/services/productVariantService";
import { formatPrice } from "../../utils/format";

const LIMIT = 10;
const emptyForm = {
  title: "",
  description: "",
  brandId: "",
  categoryId: "",
  tags: "",
  images: [],
  information: [],
  isPublished: true,
  defaultProductVariantId: "",
};

const ProductsAdmin = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [variantOptions, setVariantOptions] = useState([]);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productService.getAll({ page, limit: LIMIT, search: search || undefined, sort: "-createdAt" });
      setRows(res.data || []);
      setCount(res.count || 0);
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    brandService.getAll({ limit: 200 }).then((res) => setBrands(res.data || [])).catch(() => {});
    categoryService.getAll({ limit: 200 }).then((res) => setCategories(res.data || [])).catch(() => {});
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setVariantOptions([]);
    setFormOpen(true);
  };

  const openEdit = async (row) => {
    setEditing(row);
    setForm({
      title: row.title,
      description: row.description,
      brandId: row.brandId?._id || row.brandId,
      categoryId: row.categoryId?._id || row.categoryId,
      tags: (row.tags || []).join("، "),
      images: row.images || [],
      information: row.information || [],
      isPublished: row.isPublished,
      defaultProductVariantId: row.defaultProductVariantId?._id || row.defaultProductVariantId || "",
    });
    setFormOpen(true);
    try {
      const res = await productVariantService.getAll({ productId: row._id, limit: 100, populate: "variantId" });
      setVariantOptions(res.data || []);
    } catch {
      setVariantOptions([]);
    }
  };

  const handleInfoChange = (idx, key, value) => {
    setForm((f) => {
      const information = [...f.information];
      information[idx] = { ...information[idx], [key]: value };
      return { ...f, information };
    });
  };
  const addInfoRow = () => setForm((f) => ({ ...f, information: [...f.information, { key: "", value: "" }] }));
  const removeInfoRow = (idx) =>
    setForm((f) => ({ ...f, information: f.information.filter((_, i) => i !== idx) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        brandId: form.brandId,
        categoryId: form.categoryId,
        tags: form.tags.split(/[،,]/).map((t) => t.trim()).filter(Boolean),
        images: form.images,
        information: form.information.filter((i) => i.key && i.value),
        isPublished: form.isPublished,
        ...(form.defaultProductVariantId ? { defaultProductVariantId: form.defaultProductVariantId } : {}),
      };
      if (editing) {
        await productService.update(editing._id, payload);
        enqueueSnackbar("محصول بروزرسانی شد", { variant: "success" });
      } else {
        await productService.create(payload);
        enqueueSnackbar("محصول ایجاد شد", { variant: "success" });
      }
      setFormOpen(false);
      load();
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await productService.remove(deleteTarget._id);
      enqueueSnackbar("محصول حذف شد", { variant: "success" });
      setDeleteTarget(null);
      load();
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box>
      <AdminPageHeader title="محصولات" description="مدیریت محصولات فروشگاه" actionLabel="افزودن محصول" onAction={openCreate} />

      <TextField
        size="small"
        placeholder="جستجوی محصول..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        sx={{ mb: 2, maxWidth: 320 }}
      />

      {loading ? (
        <LoadingState />
      ) : rows.length === 0 ? (
        <EmptyState title="محصولی یافت نشد" actionLabel="افزودن محصول" onAction={openCreate} />
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>تصویر</TableCell>
                <TableCell>عنوان</TableCell>
                <TableCell>برند</TableCell>
                <TableCell>دسته‌بندی</TableCell>
                <TableCell>قیمت پایه</TableCell>
                <TableCell>فروش</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell align="left">عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row._id} hover>
                  <TableCell>
                    <Avatar variant="rounded" src={assetUrl(row.images?.[0])} />
                  </TableCell>
                  <TableCell sx={{ maxWidth: 220 }}>
                    <Typography variant="body2" noWrap>
                      {row.title}
                    </Typography>
                  </TableCell>
                  <TableCell>{row.brandId?.title || "-"}</TableCell>
                  <TableCell>{row.categoryId?.title || "-"}</TableCell>
                  <TableCell>
                    {row.defaultProductVariantId ? formatPrice(row.defaultProductVariantId.priceAfterDiscount) : "-"}
                  </TableCell>
                  <TableCell>{row.boughtCount || 0}</TableCell>
                  <TableCell>
                    <Chip size="small" label={row.isPublished ? "فعال" : "غیرفعال"} color={row.isPublished ? "success" : "default"} />
                  </TableCell>
                  <TableCell align="left">
                    <Tooltip title="مدیریت تنوع">
                      <IconButton size="small" component={RouterLink} to={`/admin/product-variants?productId=${row._id}`}>
                        <TuneRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <IconButton size="small" onClick={() => openEdit(row)}>
                      <EditRoundedIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => setDeleteTarget(row)}>
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <AppPagination count={count} limit={LIMIT} page={page} onChange={setPage} />

      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle fontWeight={700}>{editing ? "ویرایش محصول" : "افزودن محصول"}</DialogTitle>
        <DialogContent>
          <Box component="form" id="product-form" onSubmit={handleSubmit} sx={{ mt: 0.5 }}>
            <Grid container spacing={2.5}>
              <Grid item xs={12}>
                <MultiImageUploader value={form.images} onChange={(images) => setForm((f) => ({ ...f, images }))} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="برند"
                  required
                  value={form.brandId}
                  onChange={(e) => setForm((f) => ({ ...f, brandId: e.target.value }))}
                >
                  {brands.map((b) => (
                    <MenuItem key={b._id} value={b._id}>
                      {b.title}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="دسته‌بندی"
                  required
                  value={form.categoryId}
                  onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                >
                  {categories.map((c) => (
                    <MenuItem key={c._id} value={c._id}>
                      {c.title}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="عنوان محصول"
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  label="توضیحات"
                  required
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="برچسب‌ها (با ، از هم جدا کنید)"
                  value={form.tags}
                  onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                />
              </Grid>

              {editing && variantOptions.length > 0 && (
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    select
                    label="تنوع پیش‌فرض (نمایش داده شده در لیست محصولات)"
                    value={form.defaultProductVariantId}
                    onChange={(e) => setForm((f) => ({ ...f, defaultProductVariantId: e.target.value }))}
                  >
                    <MenuItem value="">تعیین نشده</MenuItem>
                    {variantOptions.map((v) => (
                      <MenuItem key={v._id} value={v._id}>
                        {v.variantId?.value} — {formatPrice(v.priceAfterDiscount)}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
              )}
              {editing && variantOptions.length === 0 && (
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">
                    برای این محصول هنوز تنوعی (رنگ/سایز، قیمت، موجودی) ثبت نشده. پس از ذخیره، از بخش «تنوع محصولات» یک تنوع اضافه کنید.
                  </Typography>
                </Grid>
              )}

              <Grid item xs={12}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    مشخصات فنی
                  </Typography>
                  <Button size="small" startIcon={<AddRoundedIcon />} onClick={addInfoRow}>
                    افزودن ردیف
                  </Button>
                </Stack>
                <Stack spacing={1.5}>
                  {form.information.map((info, idx) => (
                    <Stack direction="row" spacing={1} key={idx} alignItems="center">
                      <TextField
                        size="small"
                        placeholder="عنوان (مثلا: جنس)"
                        value={info.key}
                        onChange={(e) => handleInfoChange(idx, "key", e.target.value)}
                        sx={{ flex: 1 }}
                      />
                      <TextField
                        size="small"
                        placeholder="مقدار (مثلا: پنبه)"
                        value={info.value}
                        onChange={(e) => handleInfoChange(idx, "value", e.target.value)}
                        sx={{ flex: 1 }}
                      />
                      <IconButton size="small" onClick={() => removeInfoRow(idx)}>
                        <CloseRoundedIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  ))}
                </Stack>
              </Grid>

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={form.isPublished}
                      onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                    />
                  }
                  label="نمایش در فروشگاه"
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setFormOpen(false)} color="inherit">
            انصراف
          </Button>
          <Button type="submit" form="product-form" variant="contained" disabled={saving}>
            ذخیره محصول
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="حذف محصول"
        description="آیا از حذف این محصول مطمئن هستید؟"
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </Box>
  );
};

export default ProductsAdmin;
