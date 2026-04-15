export const paginateOffset = (query, { page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  return query.skip(skip).limit(limit);
};

export const buildPaginationMeta = (total, page, limit) => {
  page = Number(page);
  limit = Number(limit);
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasNextPage: page * limit < total,
    hasPrevPage: page > 1,
  };
};

export const paginateCursor = (query, { cursor, limit = 20, sortField = '_id', sortOrder = -1 }) => {
  if (cursor) {
    const operator = sortOrder === -1 ? '$lt' : '$gt';
    query = query.where(sortField).equals({ [operator]: cursor });
  }
  return query.sort({ [sortField]: sortOrder }).limit(limit + 1);
};

export const buildCursorMeta = (items, limit, sortField = '_id') => {
  const hasMore = items.length > limit;
  if (hasMore) items.pop();
  const nextCursor = hasMore && items.length > 0 ? items[items.length - 1][sortField] : null;
  return { items, meta: { limit, hasMore, nextCursor } };
};
