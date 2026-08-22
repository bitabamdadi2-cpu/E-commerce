import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { useSnackbar } from "notistack";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AppPagination from "../../components/common/AppPagination";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import LoadingState from "../../components/common/LoadingState";
import EmptyState from "../../components/common/EmptyState";
import productVariantService from "../../api/services/productVariantService";
import productService from "../../api/services/productService";
import variantService from "../../api/services/variantService";
import { formatPrice } from "../../utils/format";

const LIMIT = 10;
const emptyForm = { productId: "", variantId: "", quantity: 0, price: 0, discountPercent: 0 };

const ProductVariantsAdmin = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [searchParams, setSearchParams] = useSearchParams();
  const productIdFilter = searchParams.get("productId") || "";

  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [products, setProducts] = useState([]);
  const [variants, setVariants] = useState([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productVariantService.getAll({
        page,
        limit: LIMIT,
        productId: productIdFilter || undefined,
        populate: "variantId,productId",
        sort: "-createdAt",
      });
      setRows(res.data || []);
      setCount(res.count || 0);
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, productIdFilter]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    productService.getAll({ limit: 300 }).then((res) => setProducts(res.data || [])).catch(() => {});
    variantService.getAll({ limit: 300 }).then((res) => setVariants(res.data || [])).catch(() => {});
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, productId: productIdFilter || "" });
    setFormOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      productId: row.productId?._id || row.productId,
      variantId: row.variantId?._id || row.variantId,
      quantity: row.quantity,
      price: row.price,
      discountPercent: row.discountPercent || 0,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        productId: form.productId,
        variantId: form.variantId,
        quantity: Number(form.quantity),
        price: Number(form.price),
        discountPercent: Number(form.discountPercent || 0),
      };
      if (editing) {
        await productVariantService.update(editing._id, payload);
        enqueueSnackbar("تنوع محصول بروزرسانی شد", { variant: "success" });
      } else {
        await productVariantService.create(payload);
        enqueueSnackbar("تنوع محصول ایجاد شد", { variant: "success" });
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
      await productVariantService.remove(deleteTarget._id);
      enqueueSnackbar("حذف شد", { variant: "success" });
      setDeleteTarget(null);
      load();
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setDeleting(false);
    }
  };

  const filteredProductTitle = products.find((p) => p._id === productIdFilter)?.title;

  return (
    <Box>
      <AdminPageHeader
        title="تنوع محصولات (رنگ / سایز، قیمت، موجودی)"
        description="برای هر محصول می‌توانید چند تنوع با قیمت و موجودی جداگانه تعریف کنید"
        actionLabel="افزودن تنوع"
        onAction={openCreate}
      />

      <Box sx={{ mb: 2, display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
        <TextField
          size="small"
          select
          label="فیلتر بر اساس محصول"
          value={productIdFilter}
          onChange={(e) => {
            const next = new URLSearchParams(searchParams);
            if (e.target.value) next.set("productId", e.target.value);
            else next.delete("productId");
            setSearchParams(next);
            setPage(1);
          }}
          sx={{ minWidth: 260 }}
        >
          <MenuItem value="">همه محصولات</MenuItem>
          {products.map((p) => (
            <MenuItem key={p._id} value={p._id}>
              {p.title}
            </MenuItem>
          ))}
        </TextField>
        {filteredProductTitle && <Chip label={filteredProductTitle} onDelete={() => setSearchParams({})} />}
      </Box>

      {loading ? (
        <LoadingState />
      ) : rows.length === 0 ? (
        <EmptyState title="تنوعی یافت نشد" actionLabel="افزودن تنوع" onAction={openCreate} />
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>محصول</TableCell>
                <TableCell>ویژگی</TableCell>
                <TableCell>قیمت</TableCell>
                <TableCell>تخفیف</TableCell>
                <TableCell>قیمت نهایی</TableCell>
                <TableCell>موجودی</TableCell>
                <TableCell>فروش</TableCell>
                <TableCell align="left">عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row._id} hover>
                  <TableCell sx={{ maxWidth: 200 }}>
                    <Typography variant="body2" noWrap>
                      {row.productId?.title}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={`${row.variantId?.type === "color" ? "رنگ" : "سایز"}: ${row.variantId?.value}`}
                    />
                  </TableCell>
                  <TableCell>{formatPrice(row.price)}</TableCell>
                  <TableCell>{row.discountPercent}%</TableCell>
                  <TableCell>{formatPrice(row.priceAfterDiscount)}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={row.quantity}
                      color={row.quantity > 0 ? "success" : "error"}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{row.boughtCount || 0}</TableCell>
                  <TableCell align="left">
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

      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>{editing ? "ویرایش تنوع" : "افزودن تنوع"}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2.5} component="form" id="pv-form" onSubmit={handleSubmit} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                required
                label="محصول"
                value={form.productId}
                onChange={(e) => setForm((f) => ({ ...f, productId: e.target.value }))}
              >
                {products.map((p) => (
                  <MenuItem key={p._id} value={p._id}>
                    {p.title}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                required
                label="ویژگی (رنگ/سایز)"
                value={form.variantId}
                onChange={(e) => setForm((f) => ({ ...f, variantId: e.target.value }))}
              >
                {variants.map((v) => (
                  <MenuItem key={v._id} value={v._id}>
                    {v.type === "color" ? "رنگ" : "سایز"} — {v.value}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="number"
                required
                label="موجودی انبار"
                value={form.quantity}
                onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="number"
                required
                label="قیمت (تومان)"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="number"
                label="درصد تخفیف"
                value={form.discountPercent}
                onChange={(e) => setForm((f) => ({ ...f, discountPercent: e.target.value }))}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setFormOpen(false)} color="inherit">
            انصراف
          </Button>
          <Button type="submit" form="pv-form" variant="contained" disabled={saving}>
            ذخیره
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="حذف تنوع محصول"
        description="آیا از حذف این تنوع مطمئن هستید؟"
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </Box>
  );
};

export default ProductVariantsAdmin;
