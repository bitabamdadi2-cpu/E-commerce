import { useCallback, useEffect, useState } from "react";
import { Box, Button, Chip, Container, IconButton, Paper, Stack, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import { useSnackbar } from "notistack";
import addressService from "../api/services/addressService";
import AddressForm from "../components/common/AddressForm";
import ConfirmDialog from "../components/common/ConfirmDialog";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";

const Addresses = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await addressService.getAll({ limit: 50 });
      setAddresses(res.data || []);
    } catch {
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (form) => {
    setSaving(true);
    try {
      if (editing) {
        await addressService.update(editing._id, form);
        enqueueSnackbar("آدرس بروزرسانی شد", { variant: "success" });
      } else {
        await addressService.create(form);
        enqueueSnackbar("آدرس اضافه شد", { variant: "success" });
      }
      setFormOpen(false);
      setEditing(null);
      load();
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await addressService.remove(deleteTarget._id);
      enqueueSnackbar("آدرس حذف شد", { variant: "success" });
      setDeleteTarget(null);
      load();
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={800}>
          آدرس‌های من
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          آدرس جدید
        </Button>
      </Stack>

      {loading ? (
        <LoadingState />
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={<LocationOnRoundedIcon sx={{ fontSize: 56 }} />}
          title="هنوز آدرسی ثبت نکرده‌اید"
          actionLabel="افزودن آدرس"
          onAction={() => setFormOpen(true)}
        />
      ) : (
        <Stack spacing={2}>
          {addresses.map((addr) => (
            <Paper key={addr._id} variant="outlined" sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                    <Chip size="small" label={addr.title} color="primary" variant="outlined" />
                    <Typography variant="body2" color="text.secondary">
                      {addr.province}، {addr.city}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ mb: 0.5 }}>
                    {addr.description} - پلاک {addr.NO}
                    {addr.floor ? `، طبقه ${addr.floor}` : ""}
                    {addr.units ? `، واحد ${addr.units}` : ""}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    گیرنده: {addr.receiverFullName || "-"} | {addr.receiverPhoneNumber || "-"} | کد پستی: {addr.postalCode}
                  </Typography>
                </Box>
                <Stack direction="row">
                  <IconButton
                    size="small"
                    onClick={() => {
                      setEditing(addr);
                      setFormOpen(true);
                    }}
                  >
                    <EditRoundedIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => setDeleteTarget(addr)}>
                    <DeleteOutlineRoundedIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}

      <AddressForm
        open={formOpen}
        initialValue={editing}
        loading={saving}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="حذف آدرس"
        description="آیا از حذف این آدرس مطمئن هستید؟"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </Container>
  );
};

export default Addresses;
