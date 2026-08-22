import { Rating, Stack, Typography } from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";

const RatingStars = ({ value = 0, count, size = "small", showCount = true }) => (
  <Stack direction="row" spacing={0.75} alignItems="center">
    <Rating
      value={Number(value) || 0}
      precision={0.5}
      readOnly
      size={size}
      emptyIcon={<StarRoundedIcon fontSize="inherit" style={{ opacity: 0.25 }} />}
    />
    {showCount && (
      <Typography variant="caption" color="text.secondary">
        ({count ?? 0})
      </Typography>
    )}
  </Stack>
);

export default RatingStars;
