import { useRef, useState } from "react";
import { Box, CircularProgress, IconButton, Stack, Typography } from "@mui/material";
import CloudUploadRoundedIcon from "@mui/icons-material/CloudUploadRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { uploadSingleFile } from "../../api/services/uploadService";
import { assetUrl } from "../../api/axiosClient";
import { useSnackbar } from "notistack";

// Single-image uploader. value/onChange work with the raw filename string
// the backend returns (e.g. "file_1699999.jpg").
const ImageUploader = ({ value, onChange, label = "تصویر", ratio = "1 / 1" }) => {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const { enqueueSnackbar } = useSnackbar();

  const handlePick = () => inputRef.current?.click();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadSingleFile(file);
      onChange(res.data);
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <Box>
      {label && (
        <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
          {label}
        </Typography>
      )}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          maxWidth: 220,
          aspectRatio: ratio,
          borderRadius: 3,
          border: "1.5px dashed",
          borderColor: "divider",
          bgcolor: "background.default",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          cursor: "pointer",
        }}
        onClick={handlePick}
      >
        {uploading ? (
          <CircularProgress size={28} />
        ) : value ? (
          <>
            <Box
              component="img"
              src={assetUrl(value)}
              alt={label}
              sx={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              sx={{
                position: "absolute",
                top: 6,
                left: 6,
                bgcolor: "rgba(17,24,39,0.6)",
                color: "#fff",
                "&:hover": { bgcolor: "rgba(17,24,39,0.8)" },
              }}
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </>
        ) : (
          <Stack alignItems="center" spacing={0.5} color="text.secondary">
            <CloudUploadRoundedIcon />
            <Typography variant="caption">آپلود تصویر</Typography>
          </Stack>
        )}
      </Box>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleFile} />
    </Box>
  );
};

export default ImageUploader;
