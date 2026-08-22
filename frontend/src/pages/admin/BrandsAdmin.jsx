import { Avatar, Chip } from "@mui/material";
import SimpleCrudAdmin from "../../components/admin/SimpleCrudAdmin";
import brandService from "../../api/services/brandService";
import { assetUrl } from "../../api/axiosClient";

const columns = [
  {
    key: "image",
    label: "تصویر",
    render: (row) => <Avatar variant="rounded" src={assetUrl(row.image)} />,
  },
  { key: "title", label: "عنوان" },
  {
    key: "isPublished",
    label: "وضعیت",
    render: (row) => (
      <Chip size="small" label={row.isPublished ? "فعال" : "غیرفعال"} color={row.isPublished ? "success" : "default"} />
    ),
  },
];

const fields = [
  { key: "title", label: "عنوان برند", required: true },
  { key: "image", label: "لوگو برند", type: "image" },
  { key: "isPublished", label: "نمایش در فروشگاه", type: "switch", default: true },
];

const BrandsAdmin = () => (
  <SimpleCrudAdmin title="برندها" description="مدیریت برندهای فروشگاه" service={brandService} columns={columns} fields={fields} />
);

export default BrandsAdmin;
