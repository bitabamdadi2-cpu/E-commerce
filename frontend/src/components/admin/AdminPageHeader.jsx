import { Button, Stack, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";

const AdminPageHeader = ({ title, description, actionLabel, onAction }) => (
  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }} flexWrap="wrap" gap={1.5}>
    <div>
      <Typography variant="h5" fontWeight={800}>
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      )}
    </div>
    {actionLabel && onAction && (
      <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </Stack>
);

export default AdminPageHeader;
