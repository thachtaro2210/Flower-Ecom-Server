import * as authService from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/sendResponse.js';

const setRefreshTokenCookie = (res, token) => {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  const result = await authService.register({ name, email, password, phone });
  
  setRefreshTokenCookie(res, result.refreshToken);

  sendResponse(res, 201, true, 'Đăng ký tài khoản thành công', {
    user: result.user,
    accessToken: result.accessToken,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login({ email, password });
  
  setRefreshTokenCookie(res, result.refreshToken);

  sendResponse(res, 200, true, 'Đăng nhập thành công', {
    user: result.user,
    accessToken: result.accessToken,
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  const result = await authService.refresh(token);

  sendResponse(res, 200, true, 'Làm mới token thành công', result);
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user._id);
  res.clearCookie('refreshToken');

  sendResponse(res, 200, true, 'Đăng xuất thành công');
});

export const getMe = asyncHandler(async (req, res) => {
  sendResponse(res, 200, true, 'Lấy thông tin tài khoản thành công', {
    user: req.user,
  });
});
