import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { InputBase, Paper, IconButton } from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";

const SearchBox = ({ fullWidth, onSubmit }) => {
  const [value, setValue] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!value.trim()) return;
    onSubmit?.();
    navigate(`/search?q=${encodeURIComponent(value.trim())}`);
  };

  return (
    <Paper
      component="form"
      onSubmit={handleSubmit}
      elevation={0}
      sx={{
        display: "flex",
        alignItems: "center",
        px: 1.5,
        py: 0.4,
        borderRadius: 3,
        bgcolor: "background.default",
        border: "1.5px solid",
        borderColor: "divider",
        width: fullWidth ? "100%" : { xs: "100%", sm: 360 },
        transition: "border-color .15s, box-shadow .15s",
        "&:focus-within": {
          borderColor: "primary.main",
          boxShadow: (t) => `0 0 0 3px ${t.palette.primary.main}1f`,
        },
      }}
    >
      <InputBase
        sx={{ flex: 1, fontSize: 14 }}
        placeholder="جستجوی محصول، دسته یا برند..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <IconButton type="submit" size="small" color="primary">
        <SearchRoundedIcon fontSize="small" />
      </IconButton>
    </Paper>
  );
};

export default SearchBox;
