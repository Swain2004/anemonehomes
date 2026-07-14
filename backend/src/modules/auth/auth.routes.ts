import { Router } from "express";
import { loginHandler, registerHandler, meHandler } from "./auth.controller";
import { authenticate } from "@/middleware/auth";

const router = Router();

router.post("/login", loginHandler);
router.post("/register", registerHandler);
router.get("/me", authenticate, meHandler);

export default router;
