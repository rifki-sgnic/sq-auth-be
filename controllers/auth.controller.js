import dotenv from "dotenv";
import {
  getUserProfile,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
} from "../services/auth.service.js";

dotenv.config();

const COOKIE_DOMAIN = process.env.COOKIE_DOMAIN || "localhost";
const IS_PROD = process.env.NODE_ENV === "production";

export const register = async (req, res) => {
  try {
    const { user, accessToken, refreshToken } = await registerUser(req.body);

    res
      .status(201)
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        sameSite: "strict",
        secure: IS_PROD,
        domain: COOKIE_DOMAIN,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      })
      .json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        accessToken,
      });
  } catch (error) {
    console.error(error);
    res
      .status(400)
      .json({ message: "Registration failed", error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { user, accessToken, refreshToken } = await loginUser(req.body);

    res
      .status(200)
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        sameSite: "strict",
        secure: IS_PROD,
        domain: COOKIE_DOMAIN,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        accessToken,
      });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Login failed", error: error.message });
  }
};

export const refresh = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken)
      return res.status(401).json({ message: "No refresh token found" });

    const { accessToken, newRefreshToken } = await refreshAccessToken(
      refreshToken
    );

    // Rotate refresh token (optional, but recommended)
    res
      .cookie("refreshToken", newRefreshToken, {
        httpOnly: true,
        sameSite: "strict",
        secure: IS_PROD,
        domain: COOKIE_DOMAIN,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json({ accessToken });
  } catch (error) {
    console.error(error);
    res
      .status(403)
      .json({ message: "Token refresh failed", error: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    const authHeader = req.headers.authorization;
    const accessToken = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

    await logoutUser(refreshToken, accessToken);

    res
      .clearCookie("refreshToken", {
        httpOnly: true,
        sameSite: "strict",
        secure: IS_PROD,
        domain: COOKIE_DOMAIN,
      })
      .json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(400).json({ message: "Logout failed", error: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await getUserProfile(req.user.id);
    res.json(user);
  } catch (error) {
    console.error("GetMe error:", error);
    res.status(404).json({ message: error.message });
  }
};
