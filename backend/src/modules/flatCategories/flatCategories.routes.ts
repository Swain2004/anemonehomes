import { Request, Response, Router } from "express";
import { z } from "zod";
import { prisma } from "@/config/prisma";
import { authenticate, requireRole } from "@/middleware/auth";

const categorySchema = z.object({
  buildingId: z.string(),
  name: z.string(),
  areaSqft: z.number(),
  minFloor: z.number().int(),
  maxFloor: z.number().int(),
  unitSuffixes: z.array(z.number().int()),
  colorHex: z.string().optional(),
  sortOrder: z.number().int().optional(),
});

export async function listHandler(req: Request, res: Response) {
  const categories = await prisma.flatCategory.findMany({
    where: { buildingId: req.query.buildingId as string },
    orderBy: { sortOrder: "asc" },
  });
  res.json(categories);
}

// Admin-only: lets the sales/ops team change floor ranges, suffixes,
// area, or add a brand-new category WITHOUT any app code deployment.
export async function createHandler(req: Request, res: Response) {
  const input = categorySchema.parse(req.body);
  const category = await prisma.flatCategory.create({ data: input });
  res.status(201).json(category);
}

export async function updateHandler(req: Request, res: Response) {
  const input = categorySchema.partial().parse(req.body);
  const category = await prisma.flatCategory.update({
    where: { id: req.params.id },
    data: input,
  });
  res.json(category);
}

const router = Router();
router.get("/", authenticate, listHandler);
router.post("/", authenticate, requireRole("ADMIN"), createHandler);
router.patch("/:id", authenticate, requireRole("ADMIN"), updateHandler);

export default router;
