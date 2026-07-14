import { Request, Response, Router } from "express";
import { prisma } from "@/config/prisma";
import { authenticate, requireRole } from "@/middleware/auth";

export async function inventoryReportHandler(req: Request, res: Response) {
  const buildingId = req.query.buildingId as string;
  const grouped = await prisma.flat.groupBy({
    by: ["status", "flatCategoryId"],
    where: { floor: { buildingId } },
    _count: { _all: true },
  });
  res.json(grouped);
}

export async function revenueReportHandler(req: Request, res: Response) {
  const payments = await prisma.payment.aggregate({
    _sum: { amountPaid: true, amountDue: true },
  });
  res.json({
    totalCollected: payments._sum.amountPaid ?? 0,
    totalExpected: payments._sum.amountDue ?? 0,
  });
}

export async function pendingPaymentsReportHandler(_req: Request, res: Response) {
  const pending = await prisma.payment.findMany({
    where: { status: { in: ["PENDING", "PARTIAL", "OVERDUE"] } },
    include: { customer: { include: { user: true } } },
    orderBy: { dueDate: "asc" },
  });
  res.json(pending);
}

const router = Router();
router.get("/inventory", authenticate, requireRole("ADMIN"), inventoryReportHandler);
router.get("/revenue", authenticate, requireRole("ADMIN"), revenueReportHandler);
router.get("/pending-payments", authenticate, requireRole("ADMIN"), pendingPaymentsReportHandler);

export default router;
