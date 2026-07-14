import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "@/config/prisma";
import { env } from "@/config/env";
import { ApiError } from "@/middleware/errorHandler";

interface LoginInput {
  identifier: string; // email or mobile
  password: string;
}

export async function login({ identifier, password }: LoginInput) {
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: identifier }, { mobile: identifier }],
    },
  });

  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    throw new ApiError(401, "Invalid credentials");
  }

  const token = jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn as any }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
    },
  };
}

interface RegisterCustomerInput {
  name: string;
  email?: string;
  mobile?: string;
  password: string;
  phone?: string;
}

export async function registerCustomer(input: RegisterCustomerInput) {
  if (!input.email && !input.mobile) {
    throw new ApiError(400, "Either email or mobile is required");
  }

  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ email: input.email ?? undefined }, { mobile: input.mobile ?? undefined }],
    },
  });

  if (existing) {
    throw new ApiError(409, "A user with this email or mobile already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      mobile: input.mobile,
      passwordHash,
      role: "CUSTOMER",
      customer: { create: { phone: input.phone } },
    },
  });

  return login({ identifier: input.email ?? input.mobile!, password: input.password });
}
