import * as categoryService from '../services/categoryService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/sendResponse.js';

export const createCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body);
  sendResponse(res, 201, true, 'Tạo danh mục thành công', { category });
});

export const getCategories = asyncHandler(async (req, res) => {
  // Admins can pass includeInactive=true in query to view all categories
  const includeInactive = req.query.includeInactive === 'true';
  const categories = await categoryService.getCategories(includeInactive);
  sendResponse(res, 200, true, 'Lấy danh sách danh mục thành công', { categories });
});

export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryBySlug(req.params.slug);
  sendResponse(res, 200, true, 'Lấy chi tiết danh mục thành công', { category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body);
  sendResponse(res, 200, true, 'Cập nhật danh mục thành công', { category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id);
  sendResponse(res, 200, true, 'Xóa danh mục thành công');
});
