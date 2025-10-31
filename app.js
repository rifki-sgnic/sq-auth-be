import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { verifyToken } from "./middleware/auth.middleware.js";
import authRoutes from "./routes/auth.routes.js";
dotenv.config();

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
    optionsSuccessStatus: 200,
  })
);
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
app.use(morgan("dev"));
app.use(cookieParser());

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => res.json({ message: "Hello, World!" }));

app.get("/profile", verifyToken, (req, res) => {
  res.json({
    message: "This is a protected profile route",
    user: req.user,
    newAccessToken: res.newAccessToken,
  });
});

// app.get("*", (req, res) => {
//   res.status(404).json({ message: "no endpoints" });
// });

export default app;
