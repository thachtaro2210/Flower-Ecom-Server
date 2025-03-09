import express from 'express';
import {
  createOrder,
  getUserOrders,
  getOrderById,
  handleVNPayIPN,
} from '../controllers/orderController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public webhook endpoint for VNPay Server
router.get('/vnpay-ipn', handleVNPayIPN);

// Protected user order endpoints
router.post('/', protect, createOrder);
router.get('/', protect, getUserOrders);
router.get('/:id', protect, getOrderById);

export default router;
