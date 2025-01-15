import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tên danh mục không được để trống'],
      unique: true,
      trim: true,
      maxlength: [50, 'Tên danh mục tối đa 50 ký tự'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

categorySchema.index({ isActive: 1 });

export default mongoose.model('Category', categorySchema);
