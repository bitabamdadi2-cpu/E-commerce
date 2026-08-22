import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Chip,
  MenuItem,
  Paper,
  Select,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import { useSnackbar } from "notistack";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AppPagination from "../../components/common/AppPagination";
import LoadingState from "../../components/common/LoadingState";
import EmptyState from "../../components/common/EmptyState";
import * as userService from "../../api/services/userService";
import { useAuth } from "../../context/AuthContext";
import { formatDate } from "../../utils/format";

const LIMIT = 10;
const ROLE_LABEL = { user: "کاربر", admin: "ادمین", superAdmin: "سوپر ادمین" };

const UsersAdmin = () => {
  const { enqueueSnackbar } = useSnackbar();
  const { user: currentUser, isSuperAdmin } = useAuth();
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userService.getAllUsers({ page, limit: LIMIT, search: search || undefined, sort: "-createdAt" });
      setRows(res.data || []);
      setCount(res.count || 0);
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleActive = async (row) => {
    try {
      const res = await userService.updateUser(row._id, { isActive: !row.isActive });
      setRows((rs) => rs.map((r) => (r._id === row._id ? res.data : r)));
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    }
  };

  const handleRoleChange = async (row, role) => {
    try {
      const res = await userService.updateUser(row._id, { role });
      setRows((rs) => rs.map((r) => (r._id === row._id ? res.data : r)));
      enqueueSnackbar("نقش کاربر بروزرسانی شد", { variant: "success" });
    } catch (err) {
      enqueueSnackbar(err.message, { variant: "error" });
    }
  };

  return (
    <Box>
      <AdminPageHeader title="کاربران" description="مدیریت کاربران فروشگاه" />

      <TextField
        size="small"
        placeholder="جستجو با شماره موبایل..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        sx={{ mb: 2, maxWidth: 320 }}
      />

      {loading ? (
        <LoadingState />
      ) : rows.length === 0 ? (
        <EmptyState title="کاربری یافت نشد" />
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>نام</TableCell>
                <TableCell>موبایل</TableCell>
                <TableCell>نقش</TableCell>
                <TableCell>تاریخ عضویت</TableCell>
                <TableCell>وضعیت</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row._id} hover>
                  <TableCell>{row.fullName || "-"}</TableCell>
                  <TableCell dir="ltr" sx={{ textAlign: "right" }}>
                    {row.phoneNumber}
                  </TableCell>
                  <TableCell>
                    {isSuperAdmin && row._id !== currentUser._id ? (
                      <Select
                        size="small"
                        value={row.role}
                        onChange={(e) => handleRoleChange(row, e.target.value)}
                      >
                        <MenuItem value="user">کاربر</MenuItem>
                        <MenuItem value="admin">ادمین</MenuItem>
                        <MenuItem value="superAdmin">سوپر ادمین</MenuItem>
                      </Select>
                    ) : (
                      <Chip size="small" label={ROLE_LABEL[row.role]} />
                    )}
                  </TableCell>
                  <TableCell>{formatDate(row.createdAt)}</TableCell>
                  <TableCell>
                    <Switch
                      checked={row.isActive}
                      onChange={() => handleToggleActive(row)}
                      disabled={row._id === currentUser._id}
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <AppPagination count={count} limit={LIMIT} page={page} onChange={setPage} />
    </Box>
  );
};

export default UsersAdmin;
