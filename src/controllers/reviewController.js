import * as reviewService from '../services/reviewService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/sendResponse.js';

export const createReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createReview(req.user._id, req.body);
  sendResponse(res, 201, true, 'Đăng đánh giá thành công', { review });
});

export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await reviewService.getProductReviews(req.params.productId);
  sendResponse(res, 200, true, 'Lấy danh sách đánh giá thành công', { reviews });
});
