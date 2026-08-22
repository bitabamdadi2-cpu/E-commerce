import { Link as RouterLink } from "react-router-dom";
import { Box, Stack, Typography } from "@mui/material";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import { assetUrl } from "../../api/axiosClient";

const CategoryCard = ({ category }) => (
  <Stack
    component={RouterLink}
    to={`/products?categoryId=${category._id}`}
    alignItems="center"
    spacing={1}
    sx={{
      textDecoration: "none",
      color: "text.primary",
      width: 108,
      flexShrink: 0,
    }}
  >
    <Box
      sx={{
        width: 84,
        height: 84,
        borderRadius: "50%",
        bgcolor: "grey.100",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        border: "1px solid",
        borderColor: "divider",
        transition: "transform .2s, box-shadow .2s",
        "&:hover": { transform: "translateY(-3px)", boxShadow: 4 },
      }}
    >
      {category.image ? (
        <Box
          component="img"
          src={assetUrl(category.image)}
          alt={category.title}
          sx={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <CategoryRoundedIcon sx={{ color: "primary.main" }} />
      )}
    </Box>
    <Typography variant="caption" fontWeight={600} textAlign="center" noWrap sx={{ maxWidth: 100 }}>
      {category.title}
    </Typography>
  </Stack>
);

export default CategoryCard;
