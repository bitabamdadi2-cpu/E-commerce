import { Chip } from "@mui/material";
import SimpleCrudAdmin from "../../components/admin/SimpleCrudAdmin";
import discountCodeService from "../../api/services/discountCodeService";
import { formatDate } from "../../utils/format";

const columns = [
  { key: "code", label: "کد", render: (row) => <Chip size="small" label={row.code} sx={{ fontFamily: "monospace" }} /> },
  {
    key: "type",
    label: "نوع تخفیف",
    render: (row) => (row.type === "percent" ? `${row.value}%` : `${Number(row.value).toLocaleString("fa-IR")} تومان`),
  },
  { key: "maxUsedCount", label: "سقف استفاده" },
  { key: "userIdsUsed", label: "دفعات استفاده‌شده", render: (row) => row.userIdsUsed?.length || 0 },
  { key: "endDate", label: "تاریخ انقضا", render: (row) => (row.endDate ? formatDate(row.endDate) : "-") },
  {
    key: "isPublished",
    label: "وضعیت",
    render: (row) => (
      <Chip size="small" label={row.isPublished ? "فعال" : "غیرفعال"} color={row.isPublished ? "success" : "default"} />
    ),
  },
];

const fields = [
  { key: "code", label: "کد تخفیف", required: true },
  {
    key: "type",
    label: "نوع تخفیف",
    type: "select",
    required: true,
    default: "percent",
    options: [
      { value: "percent", label: "درصدی" },
      { value: "amount", label: "مبلغ ثابت (تومان)" },
    ],
  },
  { key: "value", label: "مقدار تخفیف", type: "number", required: true },
  { key: "minPrice", label: "حداقل مبلغ سبد خرید (اختیاری)", type: "number" },
  { key: "maxPrice", label: "حداکثر مبلغ سبد خرید (اختیاری)", type: "number" },
  { key: "startDate", label: "تاریخ شروع", type: "date" },
  { key: "endDate", label: "تاریخ پایان", type: "date" },
  { key: "maxUsedCount", label: "حداکثر تعداد استفاده", type: "number", default: 1 },
  { key: "freeShipping", label: "ارسال رایگان", type: "switch", default: false },
  { key: "isPublished", label: "فعال باشد", type: "switch", default: true },
];

const DiscountCodesAdmin = () => (
  <SimpleCrudAdmin
    title="کدهای تخفیف"
    description="مدیریت کدهای تخفیف فروشگاه"
    service={discountCodeService}
    columns={columns}
    fields={fields}
  />
);

export default DiscountCodesAdmin;
