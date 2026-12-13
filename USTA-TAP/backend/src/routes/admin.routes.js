import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate, allowRoles } from "../middleware/auth.js";

const router = Router();
router.use(authenticate, allowRoles("ADMIN"));

router.get("/overview", async (_req, res, next) => {
  try {
    const [users, masters, requests, pendingMasters, pendingRequests, reviews] = await Promise.all([
      prisma.user.count(), prisma.masterProfile.count(), prisma.serviceRequest.count(),
      prisma.masterProfile.count({ where: { verified: false } }),
      prisma.serviceRequest.count({ where: { status: "PENDING" } }),
      prisma.review.count()
    ]);
    res.json({ overview: { users, masters, requests, pendingMasters, pendingRequests, reviews } });
  } catch (error) { next(error); }
});
router.get("/users", async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, fullName: true, email: true, role: true, city: true, isActive: true, createdAt: true },
      orderBy: { createdAt: "desc" }, take: 200
    });
    res.json({ users });
  } catch (error) { next(error); }
});
router.patch("/users/:id/active", async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) return res.status(400).json({ message: "Öz hesabınızı deaktiv edə bilməzsiniz." });
    const user = await prisma.user.update({
      where: { id: req.params.id }, data: { isActive: Boolean(req.body.isActive) },
      select: { id: true, fullName: true, isActive: true }
    });
    res.json({ user });
  } catch (error) { next(error); }
});
router.get("/masters", async (_req, res, next) => {
  try {
    const masters = await prisma.masterProfile.findMany({
      include: { user: { select: { fullName: true, email: true } }, category: true },
      orderBy: { createdAt: "desc" }
    });
    res.json({ masters });
  } catch (error) { next(error); }
});
router.patch("/masters/:id/verify", async (req, res, next) => {
  try {
    const master = await prisma.masterProfile.update({
      where: { id: req.params.id }, data: { verified: Boolean(req.body.verified) }
    });
    res.json({ master });
  } catch (error) { next(error); }
});
router.get("/categories", async (_req, res, next) => {
  try { res.json({ categories: await prisma.category.findMany({ orderBy: { name: "asc" } }) }); }
  catch (error) { next(error); }
});
router.post("/categories", async (req, res, next) => {
  try {
    const data = z.object({ name: z.string().trim().min(2).max(80), slug: z.string().trim().min(2).max(90).regex(/^[a-z0-9-]+$/), description: z.string().max(250).optional() }).parse(req.body);
    const category = await prisma.category.create({ data });
    res.status(201).json({ category });
  } catch (error) { next(error); }
});
router.delete("/categories/:id", async (req, res, next) => {
  try {
    const used = await prisma.masterProfile.count({ where: { categoryId: req.params.id } });
    if (used) return res.status(409).json({ message: "Bu kateqoriyada ustalar var. Əvvəlcə onların kateqoriyasını dəyişin." });
    await prisma.category.delete({ where: { id: req.params.id } });
    res.json({ message: "Kateqoriya silindi." });
  } catch (error) { next(error); }
});
router.get("/requests", async (_req, res, next) => {
  try {
    const requests = await prisma.serviceRequest.findMany({
      take: 200, orderBy: { createdAt: "desc" },
      include: { customer: { select: { fullName: true } }, master: { include: { user: { select: { fullName: true } } } } }
    });
    res.json({ requests });
  } catch (error) { next(error); }
});
router.get("/reviews", async (_req, res, next) => {
  try {
    const reviews = await prisma.review.findMany({
      take: 200, orderBy: { createdAt: "desc" },
      include: { author: { select: { fullName: true } }, master: { include: { user: { select: { fullName: true } } } } }
    });
    res.json({ reviews });
  } catch (error) { next(error); }
});
router.delete("/reviews/:id", async (req, res, next) => {
  try {
    const review = await prisma.review.findUnique({ where: { id: req.params.id } });
    if (!review) return res.status(404).json({ message: "Rəy tapılmadı." });
    await prisma.review.delete({ where: { id: review.id } });
    const aggregate = await prisma.review.aggregate({ where: { masterId: review.masterId }, _avg: { rating: true }, _count: true });
    await prisma.masterProfile.update({ where: { id: review.masterId }, data: { rating: aggregate._avg.rating || 0, reviewCount: aggregate._count } });
    res.json({ message: "Rəy silindi." });
  } catch (error) { next(error); }
});
export default router;
