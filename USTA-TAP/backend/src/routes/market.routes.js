import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { authenticate, allowRoles } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { requestSchema } from "../schemas.js";

const router = Router();

router.get("/categories", async (_req, res, next) => {
  try {
    const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
    res.json({ categories });
  } catch (error) { next(error); }
});

router.get("/masters", async (req, res, next) => {
  try {
    const { q = "", category = "", city = "", page = "1" } = req.query;
    const take = 12;
    const skip = (Math.max(1, Number(page) || 1) - 1) * take;
    const where = { user: { isActive: true },
      ...(city ? { city: { contains: String(city), mode: "insensitive" } } : {}),
      ...(category ? { category: { slug: String(category) } } : {}),
      ...(q ? { OR: [
        { title: { contains: String(q), mode: "insensitive" } },
        { bio: { contains: String(q), mode: "insensitive" } },
        { user: { fullName: { contains: String(q), mode: "insensitive" } } }
      ] } : {})
    };
    const [masters, total] = await Promise.all([
      prisma.masterProfile.findMany({
        where, skip, take, orderBy: [{ verified: "desc" }, { rating: "desc" }],
        include: { user: { select: { fullName: true, avatarUrl: true } }, category: true }
      }),
      prisma.masterProfile.count({ where })
    ]);
    res.json({ masters, pagination: { page: Number(page), total, pages: Math.ceil(total / take) } });
  } catch (error) { next(error); }
});

router.get("/masters/:id", async (req, res, next) => {
  try {
    const master = await prisma.masterProfile.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { fullName: true, avatarUrl: true, createdAt: true } },
        category: true, portfolio: { orderBy: { createdAt: "desc" } },
        reviews: { include: { author: { select: { fullName: true } } }, orderBy: { createdAt: "desc" } }
      }
    });
    if (!master) return res.status(404).json({ message: "Usta tapılmadı." });
    res.json({ master });
  } catch (error) { next(error); }
});

router.post("/requests", authenticate, allowRoles("CUSTOMER"), validate(requestSchema), async (req, res, next) => {
  try {
    const master = await prisma.masterProfile.findUnique({ where: { id: req.body.masterId } });
    if (!master) return res.status(404).json({ message: "Usta tapılmadı." });
    const serviceRequest = await prisma.serviceRequest.create({
      data: { ...req.body, customerId: req.user.id },
      include: { master: { include: { user: { select: { fullName: true } } } } }
    });
    res.status(201).json({ request: serviceRequest });
  } catch (error) { next(error); }
});

router.get("/requests/mine", authenticate, async (req, res, next) => {
  try {
    const where = req.user.role === "MASTER"
      ? { master: { userId: req.user.id } }
      : { customerId: req.user.id };
    const requests = await prisma.serviceRequest.findMany({
      where, orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { fullName: true, phone: true } },
        master: { include: { user: { select: { fullName: true } } } }
      }
    });
    res.json({ requests });
  } catch (error) { next(error); }
});

router.patch("/requests/:id/status", authenticate, allowRoles("MASTER", "ADMIN"), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["ACCEPTED", "REJECTED", "COMPLETED", "CANCELLED"].includes(status)) {
      return res.status(400).json({ message: "Status düzgün deyil." });
    }
    const request = await prisma.serviceRequest.findUnique({ where: { id: req.params.id }, include: { master: true } });
    if (!request) return res.status(404).json({ message: "Sifariş tapılmadı." });
    if (req.user.role !== "ADMIN" && request.master.userId !== req.user.id) {
      return res.status(403).json({ message: "Bu sifariş sizə aid deyil." });
    }
    const updated = await prisma.serviceRequest.update({ where: { id: request.id }, data: { status } });
    res.json({ request: updated });
  } catch (error) { next(error); }
});


export default router;
