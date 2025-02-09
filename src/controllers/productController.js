import * as productService from '../services/productService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/sendResponse.js';

export const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  sendResponse(res, 201, true, 'Tạo sản phẩm thành công', { product });
});

export const getProducts = asyncHandler(async (req, res) => {
  const result = await productService.getProducts(req.query);
  sendResponse(res, 200, true, 'Lấy danh sách sản phẩm thành công', result);
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await productService.getProductBySlug(req.params.slug);
  sendResponse(res, 200, true, 'Lấy chi tiết sản phẩm thành công', { product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  sendResponse(res, 200, true, 'Cập nhật sản phẩm thành công', { product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  sendResponse(res, 200, true, 'Xóa sản phẩm thành công');
});
