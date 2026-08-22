import { useCallback, useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Divider,
  Paper,
  Rating,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import { useSnackbar } from "notistack";
import * as commentService from "../../api/services/commentService";
import { useAuth } from "../../context/AuthContext";
import { formatDate } from "../../utils/format";
import LoadingState from "../common/LoadingState";
import EmptyState from "../common/EmptyState";

const ProductComments = ({ productId, canReview }) => {
  const { isAuthenticated } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [rate, setRate] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await commentService.getProductComments(productId, { limit: 50, sort: "-createdAt" });
      setComments(res.data || []);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      await commentService.createComment({
        productId,
        content: content.trim(),
        ...(rate ? { rate } : {}),
      });
      enqueueSnackbar("نظر شما ثبت شد و پس از تایید ادمین نمایش داده می‌شود", { variant: "success" });
      setContent("");
      setRate(0);
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const topLevel = comments.filter((c) => !c.isReply);
  const repliesOf = (id) => comments.filter((c) => c.isReply && c.replyTo === id);

  return (
    <Box>
      {isAuthenticated ? (
        <Paper variant="outlined" sx={{ p: 2.5, mb: 3 }}>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
            ثبت نظر شما
          </Typography>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
            <Typography variant="body2" color="text.secondary">
              امتیاز شما:
            </Typography>
            <Rating value={rate} onChange={(_, v) => setRate(v)} />
          </Stack>
          {!canReview && (
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5 }}>
              امتیاز شما در صورتی در میانگین امتیاز محصول محاسبه می‌شود که این محصول را خریده باشید.
            </Typography>
          )}
          <TextField
            multiline
            minRows={3}
            fullWidth
            placeholder="نظر خود را درباره این محصول بنویسید..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <Button
            variant="contained"
            sx={{ mt: 1.5 }}
            onClick={handleSubmit}
            disabled={submitting || !content.trim()}
          >
            ثبت نظر
          </Button>
        </Paper>
      ) : (
        <Paper variant="outlined" sx={{ p: 2.5, mb: 3, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            برای ثبت نظر ابتدا وارد حساب کاربری خود شوید.
          </Typography>
        </Paper>
      )}

      {loading ? (
        <LoadingState label="در حال بارگذاری نظرات..." minHeight={120} />
      ) : topLevel.length === 0 ? (
        <EmptyState title="هنوز نظری ثبت نشده" description="اولین نفری باشید که نظر می‌دهد." minHeight={120} />
      ) : (
        <Stack spacing={2.5} divider={<Divider />}>
          {topLevel.map((c) => (
            <Box key={c._id}>
              <Stack direction="row" spacing={1.5}>
                <Avatar sx={{ width: 34, height: 34, bgcolor: "primary.light" }}>
                  <PersonRoundedIcon fontSize="small" />
                </Avatar>
                <Box sx={{ flexGrow: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
                    <Typography variant="body2" fontWeight={700}>
                      {c.userId?.fullName || "کاربر ویترین"}
                    </Typography>
                    {c.isBought && (
                      <Typography variant="caption" color="success.main" fontWeight={600}>
                        خریدار این محصول
                      </Typography>
                    )}
                    {c.rate > 0 && <Rating value={c.rate} size="small" readOnly />}
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(c.createdAt)}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {c.content}
                  </Typography>

                  {repliesOf(c._id).map((r) => (
                    <Box
                      key={r._id}
                      sx={{
                        mt: 1.5,
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: "background.default",
                      }}
                    >
                      <Typography variant="caption" fontWeight={700} color="primary.main">
                        پاسخ فروشگاه
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {r.content}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Stack>
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
};

export default ProductComments;
