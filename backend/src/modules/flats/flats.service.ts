import { prisma } from "@/config/prisma";
import { ApiError } from "@/middleware/errorHandler";
import { FlatStatus } from "@prisma/client";

export async function getFlatDetail(flatId: string) {
  const flat = await prisma.flat.findUnique({
    where: { id: flatId },
    include: {
      flatCategory: true,
      floor: { include: { building: true } },
      images: true,
      videos: true,
      floorPlan: true,
      customerAssignment: { include: { customer: { include: { user: true } } } },
    },
  });

  if (!flat) {
    throw new ApiError(404, "Flat not found");
  }

  return flat;
}

export async function updateFlatStatus(flatId: string, status: FlatStatus) {
  return prisma.flat.update({ where: { id: flatId }, data: { status } });
}

export async function updateFlatPrice(flatId: string, price: number) {
  return prisma.flat.update({ where: { id: flatId }, data: { price } });
}

export async function assignCustomer(flatId: string, customerId: string) {
  const flat = await prisma.flat.findUnique({ where: { id: flatId } });
  if (!flat) throw new ApiError(404, "Flat not found");

  return prisma.$transaction(async (tx) => {
    await tx.customerFlat.upsert({
      where: { flatId },
      update: { customerId },
      create: { flatId, customerId },
    });
    return tx.flat.update({ where: { id: flatId }, data: { status: FlatStatus.RESERVED } });
  });
}

export async function searchFlats(params: {
  buildingId: string;
  status?: FlatStatus;
  categoryId?: string;
}) {
  return prisma.flat.findMany({
    where: {
      floor: { buildingId: params.buildingId },
      status: params.status,
      flatCategoryId: params.categoryId,
    },
    include: { flatCategory: true, floor: true },
    orderBy: [{ floor: { floorNumber: "asc" } }, { flatNumber: "asc" }],
  });
}
