import { prisma } from "@/config/prisma";
import { ApiError } from "@/middleware/errorHandler";

/**
 * Returns a floor with its flats grouped by category.
 * No conditional logic like "if floorNumber <= 11" exists here —
 * grouping is derived purely from each flat's assigned FlatCategory,
 * which itself was assigned at generation time from FlatCategory data.
 */
export async function getFloorDetail(buildingId: string, floorNumber: number) {
  const floor = await prisma.floor.findUnique({
    where: { buildingId_floorNumber: { buildingId, floorNumber } },
    include: {
      flats: {
        include: { flatCategory: true },
        orderBy: { flatNumber: "asc" },
      },
    },
  });

  if (!floor) {
    throw new ApiError(404, "Floor not found");
  }

  const groupedByCategory = new Map<
    string,
    { categoryId: string; name: string; colorHex: string | null; flats: typeof floor.flats }
  >();

  for (const flat of floor.flats) {
    const key = flat.flatCategory.id;
    if (!groupedByCategory.has(key)) {
      groupedByCategory.set(key, {
        categoryId: flat.flatCategory.id,
        name: flat.flatCategory.name,
        colorHex: flat.flatCategory.colorHex,
        flats: [],
      });
    }
    groupedByCategory.get(key)!.flats.push(flat);
  }

  return {
    floorNumber: floor.floorNumber,
    categories: Array.from(groupedByCategory.values()),
  };
}

export async function listFloors(buildingId: string) {
  return prisma.floor.findMany({
    where: { buildingId },
    orderBy: { floorNumber: "asc" },
    select: {
      id: true,
      floorNumber: true,
      _count: { select: { flats: true } },
    },
  });
}
