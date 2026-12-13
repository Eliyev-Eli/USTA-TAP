import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.usta_token;
    if (!token) return res.status(401).json({ message: "Daxil olmaq tələb olunur." });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, fullName: true, email: true, role: true, city: true, avatarUrl: true, isActive: true }
    });
    if (!user || !user.isActive) return res.status(401).json({ message: "Hesab aktiv deyil." });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Sessiya etibarsızdır. Yenidən daxil olun." });
  }
}
export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: "Bu əməliyyat üçün icazəniz yoxdur." });
    next();
  };
}
