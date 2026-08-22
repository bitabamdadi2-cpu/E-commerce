import { Grid } from "@mui/material";
import ProductCard from "./ProductCard";
import LoadingState from "../common/LoadingState";
import EmptyState from "../common/EmptyState";
import InventoryRoundedIcon from "@mui/icons-material/Inventory2Rounded";

const ProductGrid = ({ products, loading, emptyTitle = "محصولی یافت نشد" }) => {
  if (loading) return <LoadingState label="در حال بارگذاری محصولات..." />;
  if (!products?.length)
    return <EmptyState icon={<InventoryRoundedIcon sx={{ fontSize: 56 }} />} title={emptyTitle} />;

  return (
    <Grid container spacing={2}>
      {products.map((product) => (
        <Grid item xs={6} sm={4} md={3} key={product._id}>
          <ProductCard product={product} />
        </Grid>
      ))}
    </Grid>
  );
};

export default ProductGrid;
