import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tên sản phẩm không được để trống'],
      trim: true,
      maxlength: [120, 'Tên sản phẩm tối đa 120 ký tự'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Mô tả không được để trống'],
      maxlength: [2000, 'Mô tả tối đa 2000 ký tự'],
    },
    price: {
      type: Number,
      required: [true, 'Giá không được để trống'],
      min: [0, 'Giá phải >= 0'],
    },
    originalPrice: {
      type: Number,
      default: 0, // Original price, 0 = no discount
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    images: [{ type: String }], // Cloudinary URLs
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Danh mục không được để trống'],
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Tồn kho phải >= 0'],
    },
    sold: { type: Number, default: 0 },
    tags: [{ type: String, trim: true }], // e.g. "sinh nhật", "khai trương"
    occasion: {
      type: String,
      enum: ['birthday', 'wedding', 'anniversary', 'condolence', 'congrats', 'other'],
      default: 'other',
    },
    isActive: { type: Boolean, default: true },
    avgRating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, price: 1 });
productSchema.index({ name: 'text' });
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ occasion: 1 });
productSchema.index({ sold: -1 }); // Top sellers

// Virtual: primary image is the first image in array
productSchema.virtual('image').get(function () {
  return this.images?.[0] || '';
});

// Include virtuals in JSON conversions
productSchema.set('toJSON', { virtuals: true });

export default mongoose.model('Product', productSchema);
