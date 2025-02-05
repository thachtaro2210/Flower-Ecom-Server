import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import { buildQuery } from '../utils/queryBuilder.js';

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .replace(/[^\w\s-]/g, '')       // Remove non-word chars
    .replace(/[\s_]+/g, '-')       // Replace spaces and underscores with -
    .replace(/^-+|-+$/g, '');      // Trim - from ends
};

export const createProduct = async (data) => {
  const existing = await Product.findOne({ name: data.name });
  if (existing) {
    throw new AppError('Tên sản phẩm này đã tồn tại', 400);
  }

  data.slug = slugify(data.name);
  const product = await Product.create(data);
  return product;
};

export const getProducts = async (queryParams) => {
  const { filter, sort, skip, limit, page } = buildQuery(queryParams);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  // Map image virtual manually for lean query results
  products.forEach((p) => {
    p.image = p.images?.[0] || '';
  });

  const pages = Math.ceil(total / limit);

  return {
    products,
    pagination: {
      total,
      page,
      pages,
      limit,
    },
  };
};

export const getProductBySlug = async (slug) => {
  const product = await Product.findOne({ slug })
    .populate('category', 'name slug')
    .lean();

  if (!product) {
    throw new AppError('Không tìm thấy sản phẩm này', 404);
  }

  // Map image virtual manually for lean query result
  product.image = product.images?.[0] || '';

  return product;
};

export const updateProduct = async (id, data) => {
  if (data.name) {
    data.slug = slugify(data.name);
  }

  const product = await Product.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    throw new AppError('Không tìm thấy sản phẩm này', 404);
  }
  return product;
};

export const deleteProduct = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) {
    throw new AppError('Không tìm thấy sản phẩm này', 404);
  }
  return product;
};
