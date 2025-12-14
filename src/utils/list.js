function clampInt(value, { min, max, fallback }) {
  const n = parseInt(value, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(Math.max(n, min), max);
}

function parseListQuery(query = {}) {
  const page = clampInt(query.page, { min: 1, max: 1_000_000, fallback: 1 });
  const limit = clampInt(query.limit, { min: 1, max: 50, fallback: 10 });
  const skip = (page - 1) * limit;

  const search = typeof query.search === 'string' ? query.search.trim() : '';

  const order = (String(query.order || 'asc').toLowerCase() === 'desc') ? 'desc' : 'asc';
  const sortBy = typeof query.sortBy === 'string' ? query.sortBy : 'createdAt';

  return { page, limit, skip, search, sortBy, order };
}

function safeSortField(sortBy, allowedFields, fallback = allowedFields[0]) {
  if (!sortBy) return fallback;
  return allowedFields.includes(sortBy) ? sortBy : fallback;
}

function paginationMeta(totalRecords, page, limit) {
  return {
    totalRecords,
    totalPages: Math.ceil(totalRecords / limit),
    currentPage: page,
    limit,
  };
}

module.exports = {
  parseListQuery,
  safeSortField,
  paginationMeta,
};
