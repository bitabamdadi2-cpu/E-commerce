import { Chip } from "@mui/material";
import SimpleCrudAdmin from "../../components/admin/SimpleCrudAdmin";
import variantService from "../../api/services/variantService";

const columns = [
  {
    key: "type",
    label: "نوع",
    render: (row) => <Chip size="small" label={row.type === "color" ? "رنگ" : "سایز"} />,
  },
  { key: "value", label: "مقدار" },
];

const fields = [
  {
    key: "type",
    label: "نوع ویژگی",
    type: "select",
    required: true,
    default: "size",
    options: [
      { value: "size", label: "سایز" },
      { value: "color", label: "رنگ" },
    ],
  },
  { key: "value", label: "مقدار (مثلا: قرمز یا XL)", required: true },
];

const VariantsAdmin = () => (
  <SimpleCrudAdmin
    title="ویژگی‌ها (رنگ / سایز)"
    description="مقادیر پایه‌ای که برای ساخت تنوع محصولات استفاده می‌شوند"
    service={variantService}
    columns={columns}
    fields={fields}
    searchable={false}
  />
);

export default VariantsAdmin;
