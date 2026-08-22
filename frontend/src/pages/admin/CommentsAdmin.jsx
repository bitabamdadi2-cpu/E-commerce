import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Rating,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import ReplyRoundedIcon from "@mui/icons-material/ReplyRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { useSnackbar } from "notistack";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AppPagination from "../../components/common/AppPagination";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import LoadingState from "../../components/common/LoadingState";
import EmptyState from "../../components/common/EmptyState";
import * as commentService from "../../api/services/commentService";
import { formatDateTime } from "../../utils/format";

const LIMIT = 10;

const CommentsAdmin = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const [replyTarget, setReplyTarget] = useState(null);
  const [replyContent, setReplyContent] = useState("");
  const [replying, setReplying] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await commentService.getAllComments({
        page,
        limit: LIMIT,
        sort: "-createdAt",
        isReply: false,
        ...(filter === "pending" ? { isPublished: false } : {}),
        ...(filter === "published" ? { isPublished: true } : {}),
      });
      setRows(res.data || []);
      setCount(res.count || 0);
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filter]);

  useEffect(() => {
    load();
  }, [load]);

  const togglePublish = async (row) => {
    try {
      await commentService.togglePublishComment(row._id);
      setRows((rs) => rs.map((r) => (r._id === row._id ? { ...r, isPublished: !r.isPublished } : r)));
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    }
  };

  const handleReply = async () => {
    if (!replyContent.trim()) return;
    setReplying(true);
    try {
      await commentService.replyComment({
        replyTo: replyTarget._id,
        productId: replyTarget.productId?._id || replyTarget.productId,
        content: replyContent.trim(),
      });
      enqueueSnackbar("پاسخ ثبت شد", { variant: "success" });
      setReplyTarget(null);
      setReplyContent("");
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setReplying(false);
    }
  };

  const handleDelete = async () => {
    try {
      await commentService.deleteComment(deleteTarget._id);
      enqueueSnackbar("نظر حذف شد", { variant: "success" });
      setDeleteTarget(null);
      load();
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    }
  };

  return (
    <Box>
      <AdminPageHeader title="نظرات کاربران" description="مدیریت، تایید و پاسخ به نظرات محصولات" />

      <TextField
        size="small"
        select
        label="فیلتر"
        value={filter}
        onChange={(e) => {
          setFilter(e.target.value);
          setPage(1);
        }}
        sx={{ mb: 2, minWidth: 200 }}
      >
        <MenuItem value="">همه نظرات</MenuItem>
        <MenuItem value="pending">در انتظار تایید</MenuItem>
        <MenuItem value="published">تاییدشده</MenuItem>
      </TextField>

      {loading ? (
        <LoadingState />
      ) : rows.length === 0 ? (
        <EmptyState title="نظری یافت نشد" />
      ) : (
        <Stack spacing={2}>
          {rows.map((c) => (
            <Paper key={c._id} variant="outlined" sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={1}>
                <Box sx={{ flexGrow: 1, minWidth: 240 }}>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    <Typography variant="body2" fontWeight={700}>
                      {c.userId?.fullName || c.userId?.phoneNumber || "کاربر"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      روی محصول: {c.productId?.title || "-"}
                    </Typography>
                    {c.rate > 0 && <Rating value={c.rate} size="small" readOnly />}
                    {c.isBought && <Chip size="small" label="خریدار" color="success" variant="outlined" />}
                    <Typography variant="caption" color="text.secondary">
                      {formatDateTime(c.createdAt)}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {c.content}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Stack alignItems="center">
                    <Switch checked={c.isPublished} onChange={() => togglePublish(c)} size="small" />
                    <Typography variant="caption" color="text.secondary">
                      {c.isPublished ? "نمایش" : "پنهان"}
                    </Typography>
                  </Stack>
                  <IconButton size="small" onClick={() => setReplyTarget(c)}>
                    <ReplyRoundedIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => setDeleteTarget(c)}>
                    <DeleteOutlineRoundedIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}

      <AppPagination count={count} limit={LIMIT} page={page} onChange={setPage} />

      <Dialog open={Boolean(replyTarget)} onClose={() => setReplyTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>پاسخ به نظر</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {replyTarget?.content}
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={3}
            autoFocus
            placeholder="پاسخ فروشگاه..."
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setReplyTarget(null)} color="inherit">
            انصراف
          </Button>
          <Button variant="contained" onClick={handleReply} disabled={replying || !replyContent.trim()}>
            ارسال پاسخ
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="حذف نظر"
        description="آیا از حذف این نظر (و پاسخ‌های آن) مطمئن هستید؟"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </Box>
  );
};

export default CommentsAdmin;
