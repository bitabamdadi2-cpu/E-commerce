import { Box, Stack, Typography } from "@mui/material";
import { formatPrice } from "../../utils/format";

// Shows price the way Digikala does: bold black final price, small gray
// strikethrough original price, and a solid red percent-off badge.
const PriceTag = ({ price, priceAfterDiscount, discountPercent, size = "medium" }) => {
  const hasDiscount = discountPercent > 0 && priceAfterDiscount < price;
  const mainVariant = size === "large" ? "h6" : "subtitle1";

  return (
    <Stack spacing={0.5}>
      {hasDiscount && (
        <Stack direction="row" spacing={1} alignItems="center">
          <Box
            sx={{
              bgcolor: "primary.main",
              color: "primary.contrastText",
              fontWeight: 800,
              fontSize: size === "large" ? 13 : 11,
              lineHeight: 1,
              borderRadius: "4px",
              px: 0.75,
              py: 0.5,
            }}
          >
            {discountPercent}%
          </Box>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textDecoration: "line-through" }}
          >
            {formatPrice(price)}
          </Typography>
        </Stack>
      )}
      <Typography variant={mainVariant} fontWeight={800} color="text.primary">
        {formatPrice(priceAfterDiscount ?? price)}
        <Typography component="span" variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>
          تومان
        </Typography>
      </Typography>
    </Stack>
  );
};

export default PriceTag;
