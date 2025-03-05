import Order from '../models/Order.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import { createVNPayPaymentUrl, verifyVNPaySignature } from '../utils/vnpayHelper.js';

const VALID_COUPONS = {
  'FLOWERNEW': { type: 'percentage', value: 10 },
  'XMAS20': { type: 'percentage', value: 20 },
  'FREESHIP': { type: 'fixed_shipping', value: 0 },
  'GIFT30K': { type: 'fixed', value: 30000 }
};

export const createOrder = async (userId, orderData, ipAddr) => {
  const { 
    items, 
    shippingAddress, 
    paymentMethod, 
    note, 
    deliveryDate,
    giftMessage,
    deliveryTimeSlot,
    couponCode
  } = orderData;

  if (!items || items.length === 0) {
    throw new AppError('Giỏ hàng trống', 400);
  }

  const orderItems = [];
  let subtotal = 0;

  // Verify stock and snapshot price/details
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product || !product.isActive) {
      throw new AppError(`Sản phẩm không tồn tại hoặc đã ngừng kinh doanh`, 404);
    }

    if (product.stock < item.qty) {
      throw new AppError(`Sản phẩm "${product.name}" không đủ số lượng tồn kho (Còn: ${product.stock})`, 400);
    }

    // Deduct stock, increase sold count
    product.stock -= item.qty;
    product.sold += item.qty;
    await product.save();

    // Snapshot item
    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      qty: item.qty,
    });

    subtotal += product.price * item.qty;
  }

  // Calculate fees
  let shippingFee = subtotal > 500000 ? 0 : 30000; // Freeship for orders > 500k
  let discountAmount = 0;

  if (couponCode) {
    const coupon = VALID_COUPONS[couponCode.toUpperCase().trim()];
    if (coupon) {
      if (coupon.type === 'percentage') {
        discountAmount = Math.round(subtotal * (coupon.value / 100));
      } else if (coupon.type === 'fixed') {
        discountAmount = coupon.value;
      } else if (coupon.type === 'fixed_shipping') {
        shippingFee = 0;
      }
    }
  }

  const totalAmount = Math.max(0, subtotal + shippingFee - discountAmount);

  const order = await Order.create({
    user: userId,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    note,
    deliveryDate,
    giftMessage,
    deliveryTimeSlot,
    couponCode: couponCode ? couponCode.toUpperCase().trim() : undefined,
    discountAmount,
    subtotal,
    shippingFee,
    totalAmount,
  });

  // If VNPay payment method, generate URL
  let paymentUrl = null;
  if (paymentMethod === 'vnpay') {
    paymentUrl = createVNPayPaymentUrl(null, {
      orderId: order._id,
      amount: totalAmount,
      ipAddr,
    });
  }

  return { order, paymentUrl };
};

export const getUserOrders = async (userId, query) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.max(1, Number(query.limit) || 10);
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find({ user: userId })
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments({ user: userId }),
  ]);

  return {
    orders,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit),
    },
  };
};

export const getOrderById = async (orderId, userId, role) => {
  const order = await Order.findById(orderId).populate('user', 'name email').lean();
  if (!order) {
    throw new AppError('Không tìm thấy đơn hàng này', 404);
  }

  // Ensure owner or admin
  if (role !== 'admin' && order.user._id.toString() !== userId.toString()) {
    throw new AppError('Bạn không có quyền xem đơn hàng này', 403);
  }

  return order;
};

export const handleVNPayIPN = async (vnpParams) => {
  const isValid = verifyVNPaySignature(vnpParams);
  if (!isValid) {
    return { RspCode: '97', Message: 'Invalid Checksum' };
  }

  const orderId = vnpParams['vnp_TxnRef'];
  const vnpResponseCode = vnpParams['vnp_ResponseCode'];

  const order = await Order.findById(orderId);
  if (!order) {
    return { RspCode: '01', Message: 'Order not found' };
  }

  // Check if status is already updated
  if (order.paymentStatus !== 'pending') {
    return { RspCode: '02', Message: 'Order already confirmed' };
  }

  if (vnpResponseCode === '00') {
    // Payment success
    order.paymentStatus = 'paid';
    order.status = 'confirmed';
    order.paidAt = new Date();
    await order.save();
    return { RspCode: '00', Message: 'Confirm Success' };
  } else {
    // Payment failed -> Cancel order and return product stocks
    order.status = 'cancelled';
    order.paymentStatus = 'pending';
    await order.save();

    // Revert product stocks
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.qty, sold: -item.qty },
      });
    }

    return { RspCode: '00', Message: 'Confirm Success (Failed Transaction Handled)' };
  }
};
