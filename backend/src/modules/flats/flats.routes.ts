import { Request, Response, Router } from "express";
import { z } from "zod";
import * as flatsService from "./flats.service";
import { authenticate, requireRole } from "@/middleware/auth";
import { FlatStatus } from "@prisma/client";

export async function detailHandler(req: Request, res: Response) {
  const flat = await flatsService.getFlatDetail(req.params.id);
  res.json(flat);
}

export async function searchHandler(req: Request, res: Response) {
  const { buildingId, status, categoryId } = req.query;
  const flats = await flatsService.searchFlats({
    buildingId: buildingId as string,
    status: status as FlatStatus | undefined,
    categoryId: categoryId as string | undefined,
  });
  res.json(flats);
}

export async function updateStatusHandler(req: Request, res: Response) {
  const schema = z.object({ status: z.nativeEnum(FlatStatus) });
  const { status } = schema.parse(req.body);
  const flat = await flatsService.updateFlatStatus(req.params.id, status);
  res.json(flat);
}

export async function updatePriceHandler(req: Request, res: Response) {
  const schema = z.object({ price: z.number().positive() });
  const { price } = schema.parse(req.body);
  const flat = await flatsService.updateFlatPrice(req.params.id, price);
  res.json(flat);
}

export async function assignCustomerHandler(req: Request, res: Response) {
  const schema = z.object({ customerId: z.string() });
  const { customerId } = schema.parse(req.body);
  const flat = await flatsService.assignCustomer(req.params.id, customerId);
  res.json(flat);
}

const router = Router();
router.get("/", authenticate, searchHandler);
router.get("/:id", authenticate, detailHandler);
router.patch("/:id/status", authenticate, requireRole("ADMIN"), updateStatusHandler);
router.patch("/:id/price", authenticate, requireRole("ADMIN"), updatePriceHandler);
router.post("/:id/assign-customer", authenticate, requireRole("ADMIN"), assignCustomerHandler);

export default router;
