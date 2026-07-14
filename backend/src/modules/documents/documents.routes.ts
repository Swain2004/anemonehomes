import { Request, Response, Router } from "express";
import multer from "multer";
import path from "path";
import { z } from "zod";
import { prisma } from "@/config/prisma";
import { authenticate, requireRole } from "@/middleware/auth";
import { DocumentType } from "@prisma/client";

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(process.cwd(), "uploads")),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
export const upload = multer({ storage });

const metaSchema = z.object({
  type: z.nativeEnum(DocumentType),
  title: z.string(),
  customerId: z.string().optional(),
  flatId: z.string().optional(),
});

export async function uploadHandler(req: Request, res: Response) {
  const meta = metaSchema.parse(req.body);
  const file = req.file;
  if (!file) return res.status(400).json({ message: "File is required" });

  const document = await prisma.document.create({
    data: {
      type: meta.type,
      title: meta.title,
      url: `/uploads/${file.filename}`,
      customerId: meta.customerId,
      flatId: meta.flatId,
    },
  });

  res.status(201).json(document);
}

export async function myDocumentsHandler(req: Request, res: Response) {
  const customer = await prisma.customer.findUnique({ where: { userId: req.user!.id } });
  if (!customer) return res.status(404).json({ message: "Customer profile not found" });

  const documents = await prisma.document.findMany({ where: { customerId: customer.id } });
  res.json(documents);
}

const router = Router();
router.get("/me", authenticate, requireRole("CUSTOMER"), myDocumentsHandler);
router.post("/", authenticate, requireRole("ADMIN"), upload.single("file"), uploadHandler);

export default router;
