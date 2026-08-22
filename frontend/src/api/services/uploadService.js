import axiosClient from "../axiosClient";

// POST /api/upload  (multipart, field: file) -> data: filename string
export const uploadSingleFile = (file, onProgress) => {
  const formData = new FormData();
  formData.append("file", file);
  return axiosClient.post("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: onProgress
      ? (e) => onProgress(Math.round((e.loaded * 100) / (e.total || 1)))
      : undefined,
  });
};

// POST /api/upload/multi (multipart, field: files, max 5) -> data: filename[]
export const uploadMultipleFiles = (files, onProgress) => {
  const formData = new FormData();
  Array.from(files)
    .slice(0, 5)
    .forEach((file) => formData.append("files", file));
  return axiosClient.post("/upload/multi", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: onProgress
      ? (e) => onProgress(Math.round((e.loaded * 100) / (e.total || 1)))
      : undefined,
  });
};

// DELETE /api/upload { filename }
export const deleteFile = (filename) =>
  axiosClient.delete("/upload", { data: { filename } });
