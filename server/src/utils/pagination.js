/**
 * buildPaginationOptions(query)
 * Extracts page, limit, sort, order from req.query and returns
 * { skip, limit, sort } for Mongoose and meta for the response.
 */
const buildPaginationOptions = (query = {}) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;
  const sortField = query.sort || 'createdAt';
  const sortOrder = query.order === 'asc' ? 1 : -1;
  const sort = { [sortField]: sortOrder };

  return { page, limit, skip, sort };
};

/**
 * buildPaginationMeta(total, page, limit)
 */
const buildPaginationMeta = (total, page, limit) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});

module.exports = { buildPaginationOptions, buildPaginationMeta };
