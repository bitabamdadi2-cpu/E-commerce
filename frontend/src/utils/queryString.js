// Builds a query-string object compatible with vanta-api ApiFeatures
// (page, limit, sort, fields, search, populate, plus arbitrary filter keys)
export const buildQuery = (params = {}) => {
  const clean = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    clean[key] = value;
  });
  return clean;
};
