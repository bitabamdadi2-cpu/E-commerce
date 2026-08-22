import { Avatar, Chip } from "@mui/material";
import SimpleCrudAdmin from "../../components/admin/SimpleCrudAdmin";
import sliderService from "../../api/services/sliderService";
import { assetUrl } from "../../api/axiosClient";

const columns = [
  {
    key: "image",
    label: "تصویر",
    render: (row) => <Avatar variant="rounded" src={assetUrl(row.image)} sx={{ width: 56, height: 36 }} />,
  },
  { key: "title", label: "عنوان" },
  { key: "path", label: "مسیر مقصد" },
  {
    key: "isPublished",
    label: "وضعیت",
    render: (row) => (
      <Chip size="small" label={row.isPublished ? "فعال" : "غیرفعال"} color={row.isPublished ? "success" : "default"} />
    ),
  },
];

const fields = [
  { key: "title", label: "عنوان اسلاید", required: true },
  { key: "image", label: "تصویر بنر", type: "image" },
  { key: "href", label: "لینک خارجی (URL کامل)", required: true },
  { key: "path", label: "مسیر داخلی سایت (مثلا /products)", required: true },
  { key: "isPublished", label: "نمایش در فروشگاه", type: "switch", default: true },
];

const SlidersAdmin = () => (
  <SimpleCrudAdmin
    title="اسلایدرها"
    description="مدیریت بنرهای اسلایدر صفحه اصلی"
    service={sliderService}
    columns={columns}
    fields={fields}
  />
);

export default SlidersAdmin;
