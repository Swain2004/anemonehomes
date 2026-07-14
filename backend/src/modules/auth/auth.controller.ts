import { Request, Response } from "express";
import { z } from "zod";
import * as authService from "./auth.service";

const loginSchema = z.object({
  identifier: z.string().min(3),
  password: z.string().min(6),
});

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().optional(),
  mobile: z.string().min(6).optional(),
  password: z.string().min(6),
  phone: z.string().optional(),
});

export async function loginHandler(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);
  const result = await authService.login(input);
  res.json(result);
}

export async function registerHandler(req: Request, res: Response) {
  const input = registerSchema.parse(req.body);
  const result = await authService.registerCustomer(input);
  res.status(201).json(result);
}

export async function meHandler(req: Request, res: Response) {
  res.json({ user: req.user });
}
