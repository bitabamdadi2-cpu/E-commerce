import { useEffect, useState } from "react";
import { Box, Container, Grid, Paper, Stack, TextField, Typography, Button, Avatar } from "@mui/material";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import { useSnackbar } from "notistack";
import { useAuth } from "../context/AuthContext";
import * as userService from "../api/services/userService";

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setFullName(user?.fullName || "");
  }, [user?.fullName]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({ fullName });
      enqueueSnackbar("اطلاعات با موفقیت بروزرسانی شد", { variant: "success" });
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      enqueueSnackbar("رمز عبور جدید باید حداقل ۸ کاراکتر باشد", { variant: "error" });
      return;
    }
    setSavingPassword(true);
    try {
      await userService.changePassword({
        ...(oldPassword ? { oldPassword } : {}),
        newPassword,
      });
      enqueueSnackbar("رمز عبور با موفقیت تغییر کرد", { variant: "success" });
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={800} sx={{ mb: 3 }}>
        پروفایل من
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper variant="outlined" sx={{ p: 3, textAlign: "center" }}>
            <Avatar sx={{ width: 72, height: 72, mx: "auto", mb: 1.5, bgcolor: "primary.light" }}>
              <PersonRoundedIcon fontSize="large" />
            </Avatar>
            <Typography fontWeight={700}>{user?.fullName || "بدون نام"}</Typography>
            <Typography variant="body2" color="text.secondary" dir="ltr">
              {user?.phoneNumber}
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Stack spacing={3}>
            <Paper variant="outlined" sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
                اطلاعات حساب
              </Typography>
              <Box component="form" onSubmit={handleSaveProfile}>
                <TextField
                  fullWidth
                  label="نام و نام خانوادگی"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
                <TextField
                  fullWidth
                  disabled
                  label="شماره موبایل"
                  value={user?.phoneNumber || ""}
                  sx={{ mt: 2 }}
                  inputProps={{ dir: "ltr" }}
                />
                <Button type="submit" variant="contained" sx={{ mt: 2.5 }} disabled={savingProfile}>
                  ذخیره تغییرات
                </Button>
              </Box>
            </Paper>

            <Paper variant="outlined" sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
                تغییر رمز عبور
              </Typography>
              <Box component="form" onSubmit={handleChangePassword}>
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    type="password"
                    label="رمز عبور فعلی (در صورت وجود)"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                  />
                  <TextField
                    fullWidth
                    type="password"
                    label="رمز عبور جدید"
                    helperText="حداقل ۸ کاراکتر"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </Stack>
                <Button type="submit" variant="contained" sx={{ mt: 2.5 }} disabled={savingPassword}>
                  بروزرسانی رمز عبور
                </Button>
              </Box>
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Profile;
