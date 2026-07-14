import { Request, Response, Router } from "express";
import { z } from "zod";
import { prisma } from "@/config/prisma";
import { authenticate, requireRole } from "@/middleware/auth";
import { NotificationType } from "@prisma/client";

export async function myNotificationsHandler(req: Request, res: Response) {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: "desc" },
  });
  res.json(notifications);
}

export async function markReadHandler(req: Request, res: Response) {
  const notification = await prisma.notification.update({
    where: { id: req.params.id },
    data: { read: true },
  });
  res.json(notification);
}

const sendSchema = z.object({
  userId: z.string(),
  type: z.nativeEnum(NotificationType),
  title: z.string(),
  body: z.string(),
});

export async function sendHandler(req: Request, res: Response) {
  const input = sendSchema.parse(req.body);
  const notification = await prisma.notification.create({ data: input });
  res.status(201).json(notification);
}

const router = Router();
router.get("/me", authenticate, myNotificationsHandler);
router.patch("/:id/read", authenticate, markReadHandler);
router.post("/", authenticate, requireRole("ADMIN"), sendHandler);

export default router;
