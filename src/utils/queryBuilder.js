export const buildQuery = (queryObj) => {
  const filter = {};
  
  // 1. Search filter
  if (queryObj.search) {
    // We can use a simple regex matching for flexibility, or text index
    filter.$or = [
      { name: { $regex: queryObj.search, $options: 'i' } },
      { tags: { $in: [new RegExp(queryObj.search, 'i')] } },
    ];
  }

  // 2. Category filter
  if (queryObj.category) {
    filter.category = queryObj.category;
  }

  // 3. Occasion filter
  if (queryObj.occasion) {
    filter.occasion = queryObj.occasion;
  }

  // 4. Price range filter
  if (queryObj.minPrice || queryObj.maxPrice) {
    filter.price = {};
    if (queryObj.minPrice) {
      filter.price.$gte = Number(queryObj.minPrice);
    }
    if (queryObj.maxPrice) {
      filter.price.$lte = Number(queryObj.maxPrice);
    }
  }

  // 5. Active filter
  // Admin might want to view inactive products, but by default clients only see active ones
  if (queryObj.isActive !== undefined) {
    filter.isActive = queryObj.isActive === 'true';
  } else {
    filter.isActive = true;
  }

  // 6. Sorting
  let sort = '-createdAt';
  if (queryObj.sort) {
    if (queryObj.sort === 'price-asc') sort = 'price';
    else if (queryObj.sort === 'price-desc') sort = '-price';
    else if (queryObj.sort === 'popular') sort = '-sold';
    else if (queryObj.sort === 'rating') sort = '-avgRating';
  }

  // 7. Pagination
  const page = Math.max(1, Number(queryObj.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(queryObj.limit) || 12));
  const skip = (page - 1) * limit;

  return { filter, sort, skip, limit, page };
};
