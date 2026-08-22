// Formats a number as Persian-locale Toman price string, e.g. 1500000 -> "۱,۵۰۰,۰۰۰ تومان"
export const formatPrice = (value) => {
  const num = Number(value) || 0;
  return `${num.toLocaleString("fa-IR")} تومان`;
};

export const formatNumber = (value) => Number(value || 0).toLocaleString("fa-IR");

export const formatDate = (value) => {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(value));
  } catch {
    return "";
  }
};

export const formatDateTime = (value) => {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return "";
  }
};

export const orderStatusLabel = (status) =>
  ({
    pending: "در انتظار پرداخت",
    success: "پرداخت موفق",
    failed: "پرداخت ناموفق",
  })[status] || status;

export const orderStatusColor = (status) =>
  ({
    pending: "warning",
    success: "success",
    failed: "error",
  })[status] || "default";
