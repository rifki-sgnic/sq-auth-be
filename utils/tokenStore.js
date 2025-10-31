// should be a persistent store in production (e.g., database, Redis)
// utils/tokenStore.js

const blacklistedTokens = new Set();
const refreshTokens = new Map(); // userId -> refreshToken

export const storeRefreshToken = (userId, token) => {
  refreshTokens.set(userId, token);
};

export const findRefreshToken = (userId) => {
  return refreshTokens.get(userId);
};

export const removeRefreshToken = (userId) => {
  refreshTokens.delete(userId);
};

export const blacklistToken = (token) => {
  blacklistedTokens.add(token);
};

export const isTokenBlacklisted = (token) => {
  return blacklistedTokens.has(token);
};
