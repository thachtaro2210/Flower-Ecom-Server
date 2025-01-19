import Category from '../models/Category.js';
import AppError from '../utils/AppError.js';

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

export const createCategory = async ({ name, description, image }) => {
  const existing = await Category.findOne({ name });
  if (existing) {
    throw new AppError('Tên danh mục này đã tồn tại', 400);
  }

  const slug = slugify(name);
  const category = await Category.create({ name, slug, description, image });
  return category;
};

export const getCategories = async (includeInactive = false) => {
  const query = includeInactive ? {} : { isActive: true };
  return Category.find(query).sort('name').lean();
};

export const getCategoryBySlug = async (slug) => {
  const category = await Category.findOne({ slug }).lean();
  if (!category) {
    throw new AppError('Không tìm thấy danh mục này', 404);
  }
  return category;
};

export const updateCategory = async (id, data) => {
  if (data.name) {
    data.slug = slugify(data.name);
  }
  const category = await Category.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
  if (!category) {
    throw new AppError('Không tìm thấy danh mục này', 404);
  }
  return category;
};

export const deleteCategory = async (id) => {
  const category = await Category.findByIdAndDelete(id);
  if (!category) {
    throw new AppError('Không tìm thấy danh mục này', 404);
  }
  return category;
};
