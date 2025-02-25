import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: String,        // Snapshot of product name
    image: String,       // Snapshot of product image url
    price: Number,       // Snapshot of product price at purchase
    qty: {
      type: Number,
      required: true,
      min: [1, 'Số lượng tối thiểu 1'],
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: {
      type: [orderItemSchema],
      validate: [arr => arr.length > 0, 'Đơn hàng phải có ít nhất 1 sản phẩm'],
    },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      fullAddress: { type: String, required: true },
      district: String,
      city: String,
    },
    paymentMethod: {
      type: String,
      enum: ['cod', 'vnpay'],
      default: 'cod',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'pending',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'],
      default: 'pending',
    },
    note: { type: String, maxlength: 500 },
    deliveryDate: Date,
    giftMessage: String,
    deliveryTimeSlot: String,
    couponCode: String,
    discountAmount: { type: Number, default: 0 },
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    paidAt: Date,
    deliveredAt: Date,
  },
  { timestamps: true }
);

// Indexes
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });

export default mongoose.model('Order', orderSchema);
