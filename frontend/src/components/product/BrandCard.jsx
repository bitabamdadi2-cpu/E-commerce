import { Link as RouterLink } from "react-router-dom";
import { Box, Paper, Typography } from "@mui/material";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import { assetUrl } from "../../api/axiosClient";

const BrandCard = ({ brand }) => (
  <Paper
    component={RouterLink}
    to={`/products?brandId=${brand._id}`}
    elevation={0}
    sx={{
      textDecoration: "none",
      color: "text.primary",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 1,
      p: 2,
      width: 132,
      height: 100,
      flexShrink: 0,
      border: "1px solid",
      borderColor: "divider",
      transition: "transform .2s, box-shadow .2s",
      "&:hover": { transform: "translateY(-3px)", boxShadow: 4 },
    }}
  >
    {brand.image ? (
      <Box
        component="img"
        src={assetUrl(brand.image)}
        alt={brand.title}
        sx={{ maxWidth: "70%", maxHeight: 36, objectFit: "contain" }}
      />
    ) : (
      <StorefrontRoundedIcon color="primary" />
    )}
    <Typography variant="caption" fontWeight={600} noWrap sx={{ maxWidth: 110 }}>
      {brand.title}
    </Typography>
  </Paper>
);

export default BrandCard;
