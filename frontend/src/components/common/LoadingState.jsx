import { Box, CircularProgress, Typography } from "@mui/material";

const LoadingState = ({ label = "در حال بارگذاری..." , minHeight = 240 }) => (
  <Box
    sx={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 2,
      minHeight,
      width: "100%",
      color: "text.secondary",
    }}
  >
    <CircularProgress size={36} thickness={4} />
    <Typography variant="body2">{label}</Typography>
  </Box>
);

export default LoadingState;
