import { Request, Response, Router } from "express";
import * as floorsService from "./floors.service";
import { authenticate } from "@/middleware/auth";

export async function listHandler(req: Request, res: Response) {
  const floors = await floorsService.listFloors(req.query.buildingId as string);
  res.json(floors);
}

export async function detailHandler(req: Request, res: Response) {
  const { buildingId, floorNumber } = req.params;
  const detail = await floorsService.getFloorDetail(buildingId, parseInt(floorNumber, 10));
  res.json(detail);
}

const router = Router();
router.get("/", authenticate, listHandler);
router.get("/:buildingId/:floorNumber", authenticate, detailHandler);

export default router;
