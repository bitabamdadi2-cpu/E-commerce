import { Box, Chip, Stack, Typography } from "@mui/material";

const TYPE_LABEL = { color: "رنگ", size: "سایز" };

// Groups populated productVariants (each with variantId:{type,value}) by
// variant type and lets the user pick the active ProductVariant (the SKU).
const VariantSelector = ({ variants = [], selectedId, onSelect }) => {
  const groups = variants.reduce((acc, pv) => {
    const type = pv.variantId?.type || "other";
    acc[type] = acc[type] || [];
    acc[type].push(pv);
    return acc;
  }, {});

  return (
    <Stack spacing={2}>
      {Object.entries(groups).map(([type, items]) => (
        <Box key={type}>
          <Typography variant="body2" fontWeight={700} sx={{ mb: 1 }}>
            {TYPE_LABEL[type] || type}
          </Typography>
          <Stack direction="row" flexWrap="wrap" gap={1}>
            {items.map((pv) => {
              const active = pv._id === selectedId;
              const outOfStock = pv.quantity <= 0;
              if (type === "color") {
                return (
                  <Box
                    key={pv._id}
                    onClick={() => !outOfStock && onSelect(pv)}
                    title={pv.variantId?.value}
                    sx={{
                      width: 34,
                      height: 34,
                      borderRadius: "50%",
                      bgcolor: pv.variantId?.value,
                      cursor: outOfStock ? "not-allowed" : "pointer",
                      border: active ? "2.5px solid" : "2px solid",
                      borderColor: active ? "primary.main" : "divider",
                      boxShadow: active ? 2 : 0,
                      opacity: outOfStock ? 0.35 : 1,
                      position: "relative",
                    }}
                  />
                );
              }
              return (
                <Chip
                  key={pv._id}
                  label={pv.variantId?.value}
                  clickable={!outOfStock}
                  onClick={() => !outOfStock && onSelect(pv)}
                  color={active ? "primary" : "default"}
                  variant={active ? "filled" : "outlined"}
                  sx={{ opacity: outOfStock ? 0.4 : 1, textDecoration: outOfStock ? "line-through" : "none" }}
                />
              );
            })}
          </Stack>
        </Box>
      ))}
    </Stack>
  );
};

export default VariantSelector;
