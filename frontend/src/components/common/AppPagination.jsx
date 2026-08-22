import { Box, Pagination } from "@mui/material";

const AppPagination = ({ count, limit = 12, page, onChange }) => {
  const pageCount = Math.max(Math.ceil((count || 0) / limit), 1);
  if (pageCount <= 1) return null;
  return (
    <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
      <Pagination
        count={pageCount}
        page={page}
        onChange={(_, value) => onChange(value)}
        color="primary"
        shape="rounded"
      />
    </Box>
  );
};

export default AppPagination;
