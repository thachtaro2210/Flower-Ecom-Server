import * as orderService from '../services/orderService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/sendResponse.js';

export const createOrder = asyncHandler(async (req, res) => {
  // Extract user IP address for VNPay API
  const ipAddr =
    req.headers['x-forwarded-for'] ||
    req.socket.remoteAddress ||
    '127.0.0.1';

  const result = await orderService.createOrder(req.user._id, req.body, ipAddr);
  
  sendResponse(res, 201, true, 'Đặt hàng thành công', result);
});

export const getUserOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getUserOrders(req.user._id, req.query);
  sendResponse(res, 200, true, 'Lấy danh sách đơn hàng thành công', result);
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(
    req.params.id,
    req.user._id,
    req.user.role
  );
  sendResponse(res, 200, true, 'Lấy chi tiết đơn hàng thành công', { order });
});

export const handleVNPayIPN = asyncHandler(async (req, res) => {
  // VNPay sends parameters via GET query
  const result = await orderService.handleVNPayIPN(req.query);
  
  // Respond in the specific JSON format expected by VNPay
  res.status(200).json(result);
});
