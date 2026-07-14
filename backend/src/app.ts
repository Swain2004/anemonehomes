import "express-async-errors";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { env } from "@/config/env";
import { errorHandler } from "@/middleware/errorHandler";

import authRoutes from "@/modules/auth/auth.routes";
import buildingsRoutes from "@/modules/buildings/buildings.routes";
import floorsRoutes from "@/modules/floors/floors.routes";
import flatCategoriesRoutes from "@/modules/flatCategories/flatCategories.routes";
import flatsRoutes from "@/modules/flats/flats.routes";
import customersRoutes from "@/modules/customers/customers.routes";
import paymentsRoutes from "@/modules/payments/payments.routes";
import documentsRoutes from "@/modules/documents/documents.routes";
import notificationsRoutes from "@/modules/notifications/notifications.routes";
import reportsRoutes from "@/modules/reports/reports.routes";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());
app.use(morgan("dev"));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/buildings", buildingsRoutes);
app.use("/api/floors", floorsRoutes);
app.use("/api/flat-categories", flatCategoriesRoutes);
app.use("/api/flats", flatsRoutes);
app.use("/api/customers", customersRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/documents", documentsRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/reports", reportsRoutes);

app.use(errorHandler);
