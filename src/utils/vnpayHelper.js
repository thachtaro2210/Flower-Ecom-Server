import crypto from 'crypto';
import { env } from '../config/env.js';

// Sort object keys alphabetically
const sortObject = (obj) => {
  const sorted = {};
  const keys = Object.keys(obj).sort();
  for (const key of keys) {
    sorted[key] = encodeURIComponent(obj[key]).replace(/%20/g, '+');
  }
  return sorted;
};

export const createVNPayPaymentUrl = (req, { orderId, amount, ipAddr }) => {
  const tmnCode = process.env.VNP_TMNCODE || 'placeholder_tmn';
  const hashSecret = process.env.VNP_HASHSECRET || 'placeholder_hash';
  let vnpUrl = process.env.VNP_URL || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';
  const returnUrl = process.env.VNP_RETURNURL || 'http://localhost:5173/checkout/vnpay-return';

  const date = new Date();
  const createDate = date.getFullYear() +
    ('0' + (date.getMonth() + 1)).slice(-2) +
    ('0' + date.getDate()).slice(-2) +
    ('0' + date.getHours()).slice(-2) +
    ('0' + date.getMinutes()).slice(-2) +
    ('0' + date.getSeconds()).slice(-2);

  let vnpParams = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: tmnCode,
    vnp_Locale: 'vn',
    vnp_CurrCode: 'VND',
    vnp_TxnRef: orderId.toString(),
    vnp_OrderInfo: `Thanh toan don hang ${orderId}`,
    vnp_OrderType: 'other',
    vnp_Amount: (amount * 100).toString(), // VNPay demands multiplying by 100
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: ipAddr || '127.0.0.1',
    vnp_CreateDate: createDate,
  };

  vnpParams = sortObject(vnpParams);

  // Generate query string
  const signData = Object.entries(vnpParams)
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  const hmac = crypto.createHmac('sha512', hashSecret);
  const secureHash = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

  const paymentUrl = `${vnpUrl}?${signData}&vnp_SecureHash=${secureHash}`;
  return paymentUrl;
};

export const verifyVNPaySignature = (queryParams) => {
  const hashSecret = process.env.VNP_HASHSECRET || 'placeholder_hash';
  const secureHash = queryParams['vnp_SecureHash'];

  // Delete signature parameters before validation
  const vnpParams = { ...queryParams };
  delete vnpParams['vnp_SecureHash'];
  delete vnpParams['vnp_SecureHashType'];

  const sortedParams = sortObject(vnpParams);

  const signData = Object.entries(sortedParams)
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  const hmac = crypto.createHmac('sha512', hashSecret);
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

  return secureHash === signed;
};
