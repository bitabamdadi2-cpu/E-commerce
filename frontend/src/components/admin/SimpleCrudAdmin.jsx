import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Stack,
} from "@mui/material";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { useSnackbar } from "notistack";
import AdminPageHeader from "./AdminPageHeader";
import AppPagination from "../common/AppPagination";
import ConfirmDialog from "../common/ConfirmDialog";
import LoadingState from "../common/LoadingState";
import EmptyState from "../common/EmptyState";
import ImageUploader from "../common/ImageUploader";

const buildEmptyForm = (fields) =>
  fields.reduce((acc, f) => {
    acc[f.key] = f.type === "switch" ? f.default ?? true : f.default ?? "";
    return acc;
  }, {});

const LIMIT = 10;

const SimpleCrudAdmin = ({ title, description, service, columns, fields, searchable = true }) => {
  const { enqueueSnackbar } = useSnackbar();
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(buildEmptyForm(fields));
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await service.getAll({ page, limit: LIMIT, search: search || undefined, sort: "-createdAt" });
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

  const openCreate = () => {
    setEditing(null);
    setForm(buildEmptyForm(fields));
    setFormOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    const next = buildEmptyForm(fields);
    fields.forEach((f) => {
      if (f.type === "select" && typeof row[f.key] === "object" && row[f.key]?._id) {
        next[f.key] = row[f.key]._id;
      } else if (f.type === "date" && row[f.key]) {
        next[f.key] = String(row[f.key]).slice(0, 10);
      } else {
        next[f.key] = row[f.key] ?? next[f.key];
      }
    });
    setForm(next);
    setFormOpen(true);
  };

  const handleChange = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const handleSwitch = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.checked }));
  const handleImage = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const buildPayload = () => {
    const payload = { ...form };
    fields.forEach((f) => {
      if (f.type === "select" && f.allowEmpty && payload[f.key] === "") {
        payload[f.key] = null;
      }
      if ((f.type === "number") && payload[f.key] !== "" && payload[f.key] != null) {
        payload[f.key] = Number(payload[f.key]);
      }
    });
    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = buildPayload();
      if (editing) {
        await service.update(editing._id, payload);
        enqueueSnackbar("با موفقیت بروزرسانی شد", { variant: "success" });
      } else {
        await service.create(payload);
        enqueueSnackbar("با موفقیت ایجاد شد", { variant: "success" });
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
      await service.remove(deleteTarget._id);
      enqueueSnackbar("با موفقیت حذف شد", { variant: "success" });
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
      <AdminPageHeader title={title} description={description} actionLabel="افزودن جدید" onAction={openCreate} />

      {searchable && (
        <TextField
          size="small"
          placeholder="جستجو..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          sx={{ mb: 2, maxWidth: 320 }}
        />
      )}

      {loading ? (
        <LoadingState />
      ) : rows.length === 0 ? (
        <EmptyState title="موردی یافت نشد" actionLabel="افزودن جدید" onAction={openCreate} />
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                {columns.map((c) => (
                  <TableCell key={c.key}>{c.label}</TableCell>
                ))}
                <TableCell align="left">عملیات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row._id} hover>
                  {columns.map((c) => (
                    <TableCell key={c.key}>{c.render ? c.render(row) : row[c.key]}</TableCell>
                  ))}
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
        <DialogTitle fontWeight={700}>{editing ? "ویرایش" : "افزودن"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} component="form" id="crud-form" onSubmit={handleSubmit} sx={{ mt: 0.5 }}>
            {fields.map((f) => {
              if (f.type === "image") {
                return <ImageUploader key={f.key} label={f.label} value={form[f.key]} onChange={handleImage(f.key)} />;
              }
              if (f.type === "switch") {
                return (
                  <FormControlLabel
                    key={f.key}
                    control={<Switch checked={Boolean(form[f.key])} onChange={handleSwitch(f.key)} />}
                    label={f.label}
                  />
                );
              }
              if (f.type === "select") {
                return (
                  <TextField
                    key={f.key}
                    select
                    fullWidth
                    label={f.label}
                    value={form[f.key] || ""}
                    onChange={handleChange(f.key)}
                    required={f.required}
                  >
                    {f.allowEmpty && <MenuItem value="">هیچکدام</MenuItem>}
                    {(f.options || []).map((opt) => (
                      <MenuItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </MenuItem>
                    ))}
                  </TextField>
                );
              }
              return (
                <TextField
                  key={f.key}
                  fullWidth
                  multiline={f.multiline}
                  minRows={f.multiline ? 3 : undefined}
                  type={f.type || "text"}
                  label={f.label}
                  value={form[f.key] ?? ""}
                  onChange={handleChange(f.key)}
                  required={f.required}
                  helperText={f.helperText}
                  InputLabelProps={f.type === "date" ? { shrink: true } : undefined}
                />
              );
            })}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setFormOpen(false)} color="inherit">
            انصراف
          </Button>
          <Button type="submit" form="crud-form" variant="contained" disabled={saving}>
            ذخیره
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="حذف مورد"
        description="آیا از حذف این مورد مطمئن هستید؟ این عملیات قابل بازگشت نیست."
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </Box>
  );
};

export default SimpleCrudAdmin;
