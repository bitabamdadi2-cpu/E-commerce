import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  TextField,
} from "@mui/material";

const emptyForm = {
  title: "",
  receiverFullName: "",
  receiverPhoneNumber: "",
  province: "",
  city: "",
  description: "",
  NO: "",
  floor: "",
  units: "",
  postalCode: "",
  lat: "0",
  lng: "0",
};

const AddressForm = ({ open, onClose, onSubmit, initialValue, loading }) => {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (open) setForm(initialValue ? { ...emptyForm, ...initialValue } : emptyForm);
  }, [open, initialValue]);

  const handleChange = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle fontWeight={700}>{initialValue ? "ویرایش آدرس" : "افزودن آدرس جدید"}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 0.5 }} component="form" id="address-form" onSubmit={handleSubmit}>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="عنوان آدرس (مثلا: خانه)" value={form.title} onChange={handleChange("title")} required />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="نام تحویل‌گیرنده" value={form.receiverFullName} onChange={handleChange("receiverFullName")} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="موبایل تحویل‌گیرنده" inputProps={{ dir: "ltr" }} value={form.receiverPhoneNumber} onChange={handleChange("receiverPhoneNumber")} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="کد پستی" inputProps={{ dir: "ltr" }} value={form.postalCode} onChange={handleChange("postalCode")} required />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="استان" value={form.province} onChange={handleChange("province")} required />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="شهر" value={form.city} onChange={handleChange("city")} required />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth multiline minRows={2} label="آدرس کامل" value={form.description} onChange={handleChange("description")} required />
          </Grid>
          <Grid item xs={4}>
            <TextField fullWidth label="پلاک" value={form.NO} onChange={handleChange("NO")} required />
          </Grid>
          <Grid item xs={4}>
            <TextField fullWidth label="طبقه" value={form.floor} onChange={handleChange("floor")} />
          </Grid>
          <Grid item xs={4}>
            <TextField fullWidth label="واحد" value={form.units} onChange={handleChange("units")} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">
          انصراف
        </Button>
        <Button type="submit" form="address-form" variant="contained" disabled={loading}>
          ذخیره آدرس
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddressForm;
