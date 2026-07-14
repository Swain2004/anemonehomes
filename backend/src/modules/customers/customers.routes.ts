import { Request, Response, Router } from "express";
import { prisma } from "@/config/prisma";
import { authenticate, requireRole } from "@/middleware/auth";
import { ApiError } from "@/middleware/errorHandler";

export async function myProfileHandler(req: Request, res: Response) {
  const customer = await prisma.customer.findUnique({
    where: { userId: req.user!.id },
    include: {
      user: { select: { name: true, email: true, mobile: true } },
      flats: { include: { flat: { include: { flatCategory: true, floor: true } } } },
      payments: { orderBy: { dueDate: "asc" } },
      documents: true,
    },
  });

  if (!customer) throw new ApiError(404, "Customer profile not found");
  res.json(customer);
}

export async function listCustomersHandler(req: Request, res: Response) {
  const customers = await prisma.customer.findMany({
    include: {
      user: { select: { name: true, email: true, mobile: true } },
      flats: { include: { flat: true } },
    },
  });
  res.json(customers);
}

const router = Router();
router.get("/me", authenticate, requireRole("CUSTOMER"), myProfileHandler);
router.get("/", authenticate, requireRole("ADMIN"), listCustomersHandler);

export default router;
