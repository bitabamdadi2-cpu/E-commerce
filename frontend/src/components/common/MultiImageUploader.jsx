import { useRef, useState } from "react";
import { Box, CircularProgress, IconButton, Stack, Typography } from "@mui/material";
import AddPhotoAlternateRoundedIcon from "@mui/icons-material/AddPhotoAlternateRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { uploadMultipleFiles, uploadSingleFile } from "../../api/services/uploadService";
import { assetUrl } from "../../api/axiosClient";
import { useSnackbar } from "notistack";

// Multi-image uploader for product galleries. value/onChange work with an
// array of raw filenames returned by the backend.
const MultiImageUploader = ({ value = [], onChange, max = 8 }) => {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const { enqueueSnackbar } = useSnackbar();

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      if (files.length === 1) {
        const res = await uploadSingleFile(files[0]);
        onChange([...value, res.data].slice(0, max));
      } else {
        const res = await uploadMultipleFiles(files);
        onChange([...value, ...res.data].slice(0, max));
      }
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeAt = (idx) => onChange(value.filter((_, i) => i !== idx));

  return (
    <Box>
      <Stack direction="row" flexWrap="wrap" gap={1.5}>
        {value.map((filename, idx) => (
          <Box
            key={filename + idx}
            sx={{
              position: "relative",
              width: 96,
              height: 96,
              borderRadius: 2,
              overflow: "hidden",
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Box
              component="img"
              src={assetUrl(filename)}
              sx={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <IconButton
              size="small"
              onClick={() => removeAt(idx)}
              sx={{
                position: "absolute",
                top: 2,
                left: 2,
                bgcolor: "rgba(17,24,39,0.6)",
                color: "#fff",
                p: 0.3,
                "&:hover": { bgcolor: "rgba(17,24,39,0.8)" },
              }}
            >
              <CloseRoundedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        ))}
        {value.length < max && (
          <Box
            onClick={() => inputRef.current?.click()}
            sx={{
              width: 96,
              height: 96,
              borderRadius: 2,
              border: "1.5px dashed",
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "text.secondary",
            }}
          >
            {uploading ? (
              <CircularProgress size={22} />
            ) : (
              <Stack alignItems="center" spacing={0.3}>
                <AddPhotoAlternateRoundedIcon fontSize="small" />
                <Typography variant="caption">افزودن</Typography>
              </Stack>
            )}
          </Box>
        )}
      </Stack>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleFiles}
      />
    </Box>
  );
};

export default MultiImageUploader;
