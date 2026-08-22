import { useEffect, useState } from "react";
import { Avatar, Chip } from "@mui/material";
import SimpleCrudAdmin from "../../components/admin/SimpleCrudAdmin";
import categoryService from "../../api/services/categoryService";
import { assetUrl } from "../../api/axiosClient";
import LoadingState from "../../components/common/LoadingState";

const CategoriesAdmin = () => {
  const [parentOptions, setParentOptions] = useState(null);

  useEffect(() => {
    categoryService
      .getAll({ limit: 200 })
      .then((res) => {
        setParentOptions((res.data || []).map((c) => ({ value: c._id, label: c.title })));
      })
      .catch(() => setParentOptions([]));
  }, []);

  if (parentOptions === null) return <LoadingState />;

  const columns = [
    {
      key: "image",
      label: "تصویر",
      render: (row) => <Avatar variant="rounded" src={assetUrl(row.image)} />,
    },
    { key: "title", label: "عنوان" },
    {
      key: "supCategoryId",
      label: "دسته والد",
      render: (row) => (row.supCategoryId?.title ? <Chip size="small" label={row.supCategoryId.title} /> : "-"),
    },
    {
      key: "isPublished",
      label: "وضعیت",
      render: (row) => (
        <Chip size="small" label={row.isPublished ? "فعال" : "غیرفعال"} color={row.isPublished ? "success" : "default"} />
      ),
    },
  ];

  const fields = [
    { key: "title", label: "عنوان دسته‌بندی", required: true },
    { key: "image", label: "تصویر دسته‌بندی", type: "image" },
    {
      key: "supCategoryId",
      label: "دسته والد (اختیاری)",
      type: "select",
      allowEmpty: true,
      options: parentOptions,
    },
    { key: "isPublished", label: "نمایش در فروشگاه", type: "switch", default: true },
  ];

  return (
    <SimpleCrudAdmin
      title="دسته‌بندی‌ها"
      description="مدیریت دسته‌بندی و زیردسته‌های محصولات"
      service={categoryService}
      columns={columns}
      fields={fields}
    />
  );
};

export default CategoriesAdmin;
