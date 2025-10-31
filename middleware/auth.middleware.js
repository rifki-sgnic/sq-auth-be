import jwt from "jsonwebtoken";
import { generateTokens, verifyRefreshToken } from "../utils/generateTokens.js";
import { blacklistToken, isTokenBlacklisted } from "../utils/tokenStore.js";

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;

export const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const accessToken = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;

  const refreshToken = req.cookies?.refreshToken;

  // 1️⃣ Check if access token exists and is valid
  if (accessToken) {
    // reject if already blacklisted
    if (isTokenBlacklisted(accessToken))
      return res.status(403).json({ message: "Access token is invalid" });

    try {
      const decoded = jwt.verify(accessToken, ACCESS_TOKEN_SECRET);
      req.user = decoded;
      return next(); // ✅ Token valid
    } catch (err) {
      if (err.name !== "TokenExpiredError") {
        return res.status(403).json({ message: "Invalid access token" });
      }
      // else: Token expired → continue to refresh flow
    }
  }

  // 2️⃣ No valid access token → try using refresh token
  if (!refreshToken)
    return res.status(401).json({
      message: "Access token expired or missing, please log in again",
    });

  if (isTokenBlacklisted(refreshToken))
    return res.status(403).json({ message: "Refresh token is invalid" });

  try {
    const decodedRefresh = verifyRefreshToken(refreshToken);

    // Generate a new access token (keep the same refresh token)
    const { accessToken: newAccessToken } = generateTokens(decodedRefresh);

    // Blacklist the old (expired) access token if exists
    if (accessToken) blacklistToken(accessToken);

    // Send the new access token in the response header/body
    res.newAccessToken = newAccessToken;

    req.user = decodedRefresh;
    return next();
  } catch (error) {
    return res.status(403).json({
      message: "Invalid or expired refresh token, please log in again",
    });
  }
};
