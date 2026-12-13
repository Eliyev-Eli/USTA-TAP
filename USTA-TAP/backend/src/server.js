import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import path from "node:path";
import authRoutes from "./routes/auth.routes.js";
import marketRoutes from "./routes/market.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import adminRoutes from "./routes/admin.routes.js";

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("DATABASE_URL və ən azı 32 simvolluq JWT_SECRET .env faylında təyin edilməlidir.");
}
const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use("/uploads", express.static(path.resolve("uploads"), { maxAge: "7d" }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 200, standardHeaders: true, legacyHeaders: false }));
app.get("/api/health", (_req, res) => res.json({ ok: true, service: "usta-tap-api" }));
app.use("/api/auth", authRoutes);
app.use("/api", marketRoutes);
app.use("/api", profileRoutes);
app.use("/api/admin", adminRoutes);
app.use((error, _req, res, _next) => {
  if (error?.name === "ZodError") return res.status(400).json({ message: "Məlumatlar düzgün deyil.", errors: error.flatten().fieldErrors });
  if (error?.code === "P2002") return res.status(409).json({ message: "Bu məlumat artıq istifadə olunur." });
  if (error?.code === "P2025") return res.status(404).json({ message: "Məlumat tapılmadı." });
  if (error?.message?.includes("Şəkil") || error?.code === "LIMIT_FILE_SIZE") return res.status(400).json({ message: error.message || "Şəkil 5 MB-dan böyük ola bilməz." });
  console.error(error);
  res.status(500).json({ message: "Server xətası baş verdi." });
});
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`USTA TAP API: http://localhost:${port}`));
