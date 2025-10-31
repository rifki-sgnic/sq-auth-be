import bcrypt from "bcrypt";
import db from "../models/index.js";
import { generateTokens, verifyRefreshToken } from "../utils/generateTokens.js";
import {
  blacklistToken,
  findRefreshToken,
  isTokenBlacklisted,
  removeRefreshToken,
  storeRefreshToken,
} from "../utils/tokenStore.js";

const { User } = db;

export const registerUser = async (data) => {
  const { name, email, password, role } = data;

  const existing = await User.findOne({ where: { email } });
  if (existing) throw new Error("Email already exists");

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role,
  });

  const { accessToken, refreshToken } = generateTokens(user);

  // Optionally store refresh token in memory/db
  storeRefreshToken(user.id, refreshToken);

  return { user, accessToken, refreshToken };
};

export const loginUser = async (data) => {
  const { email, password } = data;
  const user = await User.findOne({ where: { email } });
  if (!user) throw new Error("Invalid email or password");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error("Invalid email or password");

  const { accessToken, refreshToken } = generateTokens(user);
  storeRefreshToken(user.id, refreshToken);

  return { user, accessToken, refreshToken };
};

export const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) throw new Error("No refresh token provided");

  // Check if token blacklisted or revoked
  if (isTokenBlacklisted(refreshToken))
    throw new Error("Refresh token is invalidated");

  const decoded = verifyRefreshToken(refreshToken);
  const user = await User.findByPk(decoded.id);
  if (!user) throw new Error("User not found");

  // Optional: Check if refresh token matches stored one (for rotation)
  const storedToken = findRefreshToken(user.id);
  if (storedToken && storedToken !== refreshToken)
    throw new Error("Refresh token has been rotated or reused");

  const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

  // Rotate refresh token (replace old)
  removeRefreshToken(user.id);
  storeRefreshToken(user.id, newRefreshToken);

  return { accessToken, newRefreshToken };
};

export const logoutUser = async (refreshToken, accessToken) => {
  if (refreshToken) blacklistToken(refreshToken);
  if (accessToken) blacklistToken(accessToken);

  // Optional: remove from persistent store if using DB
  removeRefreshToken(refreshToken);

  return { message: "Logged out successfully" };
};

export const getUserProfile = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: ["id", "name", "email", "role", "createdAt", "updatedAt"],
  });

  if (!user) throw new Error("User not found");

  return user;
};
