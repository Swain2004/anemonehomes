import { Request, Response } from "express";
import { Router } from "express";
import * as buildingsService from "./buildings.service";
import { authenticate } from "@/middleware/auth";

export async function listHandler(req: Request, res: Response) {
  const buildings = await buildingsService.listBuildings();
  res.json(buildings);
}

export async function overviewHandler(req: Request, res: Response) {
  const overview = await buildingsService.getBuildingOverview(req.params.id);
  res.json(overview);
}

const router = Router();
router.get("/", authenticate, listHandler);
router.get("/:id", authenticate, overviewHandler);

export default router;
