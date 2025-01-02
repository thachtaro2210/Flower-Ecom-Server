import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { env } from '../config/env.js';

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRE,
  });

  const refreshToken = jwt.sign({ id: userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRE,
  });

  return { accessToken, refreshToken };
};

export const register = async ({ name, email, password, phone }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email này đã được sử dụng', 400);
  }

  const user = await User.create({ name, email, password, phone });
  const { accessToken, refreshToken } = generateTokens(user._id);

  // Save refresh token to user
  user.refreshToken = refreshToken;
  await user.save();

  // Exclude password from output
  user.password = undefined;

  return { user, accessToken, refreshToken };
};

export const login = async ({ email, password }) => {
  // Explicitly select password to compare
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Email hoặc mật khẩu không chính xác', 401);
  }

  const { accessToken, refreshToken } = generateTokens(user._id);

  user.refreshToken = refreshToken;
  await user.save();

  user.password = undefined;
  return { user, accessToken, refreshToken };
};

export const refresh = async (token) => {
  if (!token) {
    throw new AppError('Refresh token không tồn tại', 401);
  }

  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select('+refreshToken');

    if (!user || user.refreshToken !== token) {
      throw new AppError('Refresh token không hợp lệ hoặc đã hết hạn', 401);
    }

    // Generate new access token
    const newAccessToken = jwt.sign({ id: user._id }, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRE,
    });

    return { accessToken: newAccessToken };
  } catch (error) {
    throw new AppError('Refresh token không hợp lệ, vui lòng đăng nhập lại', 401);
  }
};

export const logout = async (userId) => {
  const user = await User.findById(userId);
  if (user) {
    user.refreshToken = undefined;
    await user.save();
  }
};
