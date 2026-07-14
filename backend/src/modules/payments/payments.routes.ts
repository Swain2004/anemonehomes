import { Request, Response, Router } from "express";
import { z } from "zod";
import { prisma } from "@/config/prisma";
import { authenticate, requireRole } from "@/middleware/auth";

const createPaymentSchema = z.object({
  customerId: z.string(),
  installmentNo: z.number().int(),
  label: z.string().optional(),
  amountDue: z.number().positive(),
  dueDate: z.coerce.date(),
});

export async function myPaymentsHandler(req: Request, res: Response) {
  const customer = await prisma.customer.findUnique({ where: { userId: req.user!.id } });
  if (!customer) return res.status(404).json({ message: "Customer profile not found" });

  const payments = await prisma.payment.findMany({
    where: { customerId: customer.id },
    orderBy: { dueDate: "asc" },
  });
  res.json(payments);
}

export async function createPaymentHandler(req: Request, res: Response) {
  const input = createPaymentSchema.parse(req.body);
  const payment = await prisma.payment.create({ data: input });
  res.status(201).json(payment);
}

export async function recordPaymentHandler(req: Request, res: Response) {
  const schema = z.object({ amountPaid: z.number().positive() });
  const { amountPaid } = schema.parse(req.body);

  const existing = await prisma.payment.findUniqueOrThrow({ where: { id: req.params.id } });
  const newPaid = Number(existing.amountPaid) + amountPaid;
  const status = newPaid >= Number(existing.amountDue) ? "PAID" : "PARTIAL";

  const payment = await prisma.payment.update({
    where: { id: req.params.id },
    data: { amountPaid: newPaid, status, paidAt: status === "PAID" ? new Date() : undefined },
  });
  res.json(payment);
}

const router = Router();
router.get("/me", authenticate, requireRole("CUSTOMER"), myPaymentsHandler);
router.post("/", authenticate, requireRole("ADMIN"), createPaymentHandler);
router.patch("/:id/record", authenticate, requireRole("ADMIN"), recordPaymentHandler);

export default router;
