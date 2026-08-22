import { Link as RouterLink } from "react-router-dom";
import { Button, Container, Stack, Typography } from "@mui/material";
import SentimentDissatisfiedRoundedIcon from "@mui/icons-material/SentimentDissatisfiedRounded";

const NotFound = () => (
  <Container maxWidth="xs" sx={{ py: { xs: 10, sm: 16 } }}>
    <Stack alignItems="center" spacing={2} textAlign="center">
      <SentimentDissatisfiedRoundedIcon sx={{ fontSize: 84, color: "text.disabled" }} />
      <Typography variant="h4" fontWeight={800}>
        ۴۰۴
      </Typography>
      <Typography variant="body1" color="text.secondary">
        صفحه مورد نظر پیدا نشد.
      </Typography>
      <Button component={RouterLink} to="/" variant="contained" sx={{ mt: 1 }}>
        بازگشت به صفحه اصلی
      </Button>
    </Stack>
  </Container>
);

export default NotFound;
