import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Container,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import { useSnackbar } from "notistack";
import { useAuth } from "../context/AuthContext";

const PHONE_REGEX = /^09\d{9}$/;

const Login = () => {
  const { checkPhone, loginWithOtp, loginWithPassword, resendCode, forgetPassword } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  const [step, setStep] = useState("phone"); // phone | password | otp | forgot
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    timerRef.current = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [cooldown]);

  const startCooldown = () => setCooldown(90);

  const handlePhoneSubmit = async (e) => {
    e.preventDefault();
    if (!PHONE_REGEX.test(phoneNumber)) {
      enqueueSnackbar("شماره موبایل معتبر نیست", { variant: "error" });
      return;
    }
    setLoading(true);
    try {
      const res = await checkPhone(phoneNumber);
      if (res.data.passwordExist) {
        setStep("password");
      } else {
        startCooldown();
        setStep("otp");
      }
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginWithPassword(phoneNumber, password);
      enqueueSnackbar("خوش آمدید", { variant: "success" });
      navigate(from, { replace: true });
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginWithOtp(phoneNumber, code);
      enqueueSnackbar("خوش آمدید", { variant: "success" });
      navigate(from, { replace: true });
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      enqueueSnackbar("رمز عبور باید حداقل ۸ کاراکتر باشد", { variant: "error" });
      return;
    }
    setLoading(true);
    try {
      await forgetPassword(phoneNumber, code, newPassword);
      enqueueSnackbar("رمز عبور با موفقیت تغییر کرد، اکنون وارد شوید", { variant: "success" });
      setStep("password");
      setPassword("");
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const switchToOtp = async () => {
    setLoading(true);
    try {
      await resendCode(phoneNumber);
      startCooldown();
      setStep("otp");
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const switchToForgot = async () => {
    setLoading(true);
    try {
      await resendCode(phoneNumber);
      startCooldown();
      setStep("forgot");
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setLoading(true);
    try {
      await resendCode(phoneNumber);
      startCooldown();
      enqueueSnackbar("کد تایید مجدد ارسال شد", { variant: "success" });
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ py: { xs: 5, sm: 10 } }}>
      <Stack alignItems="center" spacing={1} sx={{ mb: 3 }}>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            bgcolor: "primary.main",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StorefrontRoundedIcon />
        </Box>
        <Typography variant="h6" fontWeight={800}>
          ورود یا ثبت‌نام
        </Typography>
        <Typography variant="body2" color="text.secondary" textAlign="center">
          با شماره موبایل خود وارد {import.meta.env.VITE_APP_NAME || "ویترین"} شوید
        </Typography>
      </Stack>

      <Paper variant="outlined" sx={{ p: 3 }}>
        {step === "phone" && (
          <Box component="form" onSubmit={handlePhoneSubmit}>
            <TextField
              fullWidth
              autoFocus
              label="شماره موبایل"
              placeholder="09xxxxxxxxx"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
              inputProps={{ maxLength: 11, dir: "ltr", style: { textAlign: "left" } }}
            />
            <Button fullWidth variant="contained" size="large" type="submit" sx={{ mt: 2.5 }} disabled={loading}>
              ادامه
            </Button>
          </Box>
        )}

        {step === "password" && (
          <Box component="form" onSubmit={handlePasswordSubmit}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              رمز عبور حساب <b dir="ltr">{phoneNumber}</b> را وارد کنید
            </Typography>
            <TextField
              fullWidth
              autoFocus
              type="password"
              label="رمز عبور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button fullWidth variant="contained" size="large" type="submit" sx={{ mt: 2.5 }} disabled={loading}>
              ورود
            </Button>
            <Stack direction="row" justifyContent="space-between" sx={{ mt: 2 }}>
              <Link component="button" type="button" variant="body2" onClick={switchToOtp}>
                ورود با کد تایید
              </Link>
              <Link component="button" type="button" variant="body2" onClick={switchToForgot}>
                فراموشی رمز عبور
              </Link>
            </Stack>
            <Link component="button" type="button" variant="body2" sx={{ mt: 1, display: "block" }} onClick={() => setStep("phone")}>
              تغییر شماره موبایل
            </Link>
          </Box>
        )}

        {step === "otp" && (
          <Box component="form" onSubmit={handleOtpSubmit}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              کد تایید پیامک‌شده به <b dir="ltr">{phoneNumber}</b> را وارد کنید
            </Typography>
            <TextField
              fullWidth
              autoFocus
              label="کد تایید"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              inputProps={{ maxLength: 6, dir: "ltr", style: { textAlign: "left", letterSpacing: 4 } }}
            />
            <Button fullWidth variant="contained" size="large" type="submit" sx={{ mt: 2.5 }} disabled={loading}>
              ورود
            </Button>
            <Stack direction="row" justifyContent="space-between" sx={{ mt: 2 }}>
              <Link
                component="button"
                type="button"
                variant="body2"
                onClick={handleResend}
                disabled={cooldown > 0}
                sx={{ opacity: cooldown > 0 ? 0.5 : 1 }}
              >
                {cooldown > 0 ? `ارسال مجدد کد (${cooldown})` : "ارسال مجدد کد"}
              </Link>
              <Link component="button" type="button" variant="body2" onClick={() => setStep("phone")}>
                تغییر شماره موبایل
              </Link>
            </Stack>
          </Box>
        )}

        {step === "forgot" && (
          <Box component="form" onSubmit={handleForgotSubmit}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              کد تایید پیامک‌شده و رمز عبور جدید را وارد کنید
            </Typography>
            <Stack spacing={2}>
              <TextField
                fullWidth
                autoFocus
                label="کد تایید"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                inputProps={{ maxLength: 6, dir: "ltr" }}
              />
              <TextField
                fullWidth
                type="password"
                label="رمز عبور جدید"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                helperText="حداقل ۸ کاراکتر"
              />
            </Stack>
            <Button fullWidth variant="contained" size="large" type="submit" sx={{ mt: 2.5 }} disabled={loading}>
              تغییر رمز عبور
            </Button>
            <Link component="button" type="button" variant="body2" sx={{ mt: 2, display: "block" }} onClick={() => setStep("password")}>
              بازگشت
            </Link>
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default Login;
