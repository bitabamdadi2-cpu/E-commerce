import { Box, Typography, Button } from "@mui/material";
import InboxRoundedIcon from "@mui/icons-material/InboxRounded";

const EmptyState = ({
  icon,
  title = "چیزی پیدا نشد",
  description,
  actionLabel,
  onAction,
  minHeight = 260,
}) => (
  <Box
    sx={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      gap: 1,
      minHeight,
      width: "100%",
      color: "text.secondary",
      py: 4,
    }}
  >
    <Box sx={{ color: "text.disabled", mb: 1 }}>
      {icon || <InboxRoundedIcon sx={{ fontSize: 56 }} />}
    </Box>
    <Typography variant="subtitle1" fontWeight={700} color="text.primary">
      {title}
    </Typography>
    {description && (
      <Typography variant="body2" sx={{ maxWidth: 360 }}>
        {description}
      </Typography>
    )}
    {actionLabel && onAction && (
      <Button variant="contained" onClick={onAction} sx={{ mt: 2 }}>
        {actionLabel}
      </Button>
    )}
  </Box>
);

export default EmptyState;
