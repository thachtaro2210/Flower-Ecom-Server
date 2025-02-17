import Review from '../models/Review.js';
import AppError from '../utils/AppError.js';

export const createReview = async (userId, { product, rating, comment }) => {
  const existing = await Review.findOne({ product, user: userId });
  if (existing) {
    throw new AppError('Bạn đã đánh giá sản phẩm này rồi', 400);
  }

  const review = await Review.create({
    product,
    user: userId,
    rating,
    comment,
  });

  return review;
};

export const getProductReviews = async (productId) => {
  return Review.find({ product: productId })
    .populate('user', 'name avatar')
    .sort('-createdAt')
    .lean();
};
