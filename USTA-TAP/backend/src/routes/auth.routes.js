import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { loginSchema, registerSchema } from "../schemas.js";

const router = Router();
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000
};

router.post("/register", validate(registerSchema), async (req, res, next) => {
  try {
    const { fullName, email, password, phone, city, role } = req.body;
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, ...(phone ? [{ phone }] : [])] }
    });
    if (existing) return res.status(409).json({ message: "Bu e-poçt və ya telefon artıq qeydiyyatdan keçib." });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { fullName, email, passwordHash, phone, city, role },
      select: { id: true, fullName: true, email: true, role: true, city: true }
    });

    if (role === "MASTER") {
      const defaultCategory = await prisma.category.findFirst();
      if (defaultCategory) {
        await prisma.masterProfile.create({
          data: {
            userId: user.id, categoryId: defaultCategory.id,
            title: "Yeni usta profili", bio: "Profil məlumatları tezliklə yenilənəcək.",
            city: city || "Bakı"
          }
        });
      }
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("usta_token", token, cookieOptions).status(201).json({ user });
  } catch (error) { next(error); }
});

router.post("/login", validate(loginSchema), async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { email: req.body.email } });
    if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
      return res.status(401).json({ message: "E-poçt və ya şifrə yanlışdır." });
    }
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("usta_token", token, cookieOptions).json({
      user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role, city: user.city }
    });
  } catch (error) { next(error); }
});

router.post("/logout", (_req, res) => {
  res.clearCookie("usta_token", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  res.json({ message: "Hesabdan çıxış edildi." });
});

router.get("/me", authenticate, (req, res) => res.json({ user: req.user }));

export default router;
