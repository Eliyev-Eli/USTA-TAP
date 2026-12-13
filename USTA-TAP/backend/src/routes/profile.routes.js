import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate, allowRoles } from "../middleware/auth.js";
import { imageUpload } from "../middleware/upload.js";

const router = Router();
const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(7).max(20).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(60).optional().or(z.literal(""))
});
const masterSchema = z.object({
  categoryId: z.string().min(1),
  title: z.string().trim().min(3).max(100),
  bio: z.string().trim().min(20).max(2000),
  experienceYears: z.coerce.number().int().min(0).max(60),
  city: z.string().trim().min(2).max(60),
  address: z.string().trim().max(250).optional().or(z.literal("")),
  hourlyRate: z.coerce.number().int().min(0).max(100000).optional()
});

router.patch("/profile", authenticate, async (req, res, next) => {
  try {
    const data = profileSchema.parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { ...data, phone: data.phone || null, city: data.city || null },
      select: { id: true, fullName: true, email: true, phone: true, city: true, role: true, avatarUrl: true }
    });
    res.json({ user });
  } catch (error) { next(error); }
});

router.post("/profile/avatar", authenticate, imageUpload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Şəkil seçilməyib." });
    const avatarUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    const user = await prisma.user.update({
      where: { id: req.user.id }, data: { avatarUrl },
      select: { id: true, fullName: true, email: true, role: true, avatarUrl: true }
    });
    res.json({ user });
  } catch (error) { next(error); }
});

router.get("/master/profile", authenticate, allowRoles("MASTER"), async (req, res, next) => {
  try {
    const master = await prisma.masterProfile.findUnique({
      where: { userId: req.user.id }, include: { category: true, portfolio: true }
    });
    if (!master) return res.status(404).json({ message: "Usta profili tapılmadı." });
    res.json({ master });
  } catch (error) { next(error); }
});

router.patch("/master/profile", authenticate, allowRoles("MASTER"), async (req, res, next) => {
  try {
    const data = masterSchema.parse(req.body);
    const master = await prisma.masterProfile.update({
      where: { userId: req.user.id }, data
    });
    res.json({ master });
  } catch (error) { next(error); }
});

router.post("/master/portfolio", authenticate, allowRoles("MASTER"), imageUpload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Şəkil seçilməyib." });
    const title = String(req.body.title || "").trim();
    if (title.length < 3 || title.length > 100) return res.status(400).json({ message: "Başlıq 3-100 simvol olmalıdır." });
    const master = await prisma.masterProfile.findUnique({ where: { userId: req.user.id } });
    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    const item = await prisma.portfolioItem.create({
      data: { masterId: master.id, title, description: String(req.body.description || "").slice(0, 500), imageUrl }
    });
    res.status(201).json({ item });
  } catch (error) { next(error); }
});

router.delete("/master/portfolio/:id", authenticate, allowRoles("MASTER"), async (req, res, next) => {
  try {
    const master = await prisma.masterProfile.findUnique({ where: { userId: req.user.id } });
    const item = await prisma.portfolioItem.findFirst({ where: { id: req.params.id, masterId: master.id } });
    if (!item) return res.status(404).json({ message: "Portfolio nümunəsi tapılmadı." });
    await prisma.portfolioItem.delete({ where: { id: item.id } });
    res.json({ message: "Nümunə silindi." });
  } catch (error) { next(error); }
});

router.post("/masters/:id/reviews", authenticate, allowRoles("CUSTOMER"), async (req, res, next) => {
  try {
    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || "").trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length < 5 || comment.length > 1000) {
      return res.status(400).json({ message: "1-5 ulduz seçin və ən azı 5 simvolluq rəy yazın." });
    }
    const master = await prisma.masterProfile.findUnique({ where: { id: req.params.id } });
    if (!master) return res.status(404).json({ message: "Usta tapılmadı." });
    const hasCompletedRequest = await prisma.serviceRequest.findFirst({
      where: { customerId: req.user.id, masterId: master.id, status: "COMPLETED" }
    });
    if (!hasCompletedRequest) return res.status(403).json({ message: "Rəy yazmaq üçün tamamlanmış sifarişiniz olmalıdır." });
    const review = await prisma.review.create({
      data: { authorId: req.user.id, masterId: master.id, rating, comment }
    });
    const aggregate = await prisma.review.aggregate({ where: { masterId: master.id }, _avg: { rating: true }, _count: true });
    await prisma.masterProfile.update({
      where: { id: master.id },
      data: { rating: aggregate._avg.rating || 0, reviewCount: aggregate._count }
    });
    res.status(201).json({ review });
  } catch (error) { next(error); }
});

export default router;
