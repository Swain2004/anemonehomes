import { prisma } from "@/config/prisma";
import { ApiError } from "@/middleware/errorHandler";

export async function getBuildingOverview(buildingId: string) {
  const building = await prisma.building.findUnique({
    where: { id: buildingId },
    include: {
      amenities: true,
      flatCategories: { orderBy: { sortOrder: "asc" } },
      floors: {
        orderBy: { floorNumber: "asc" },
        select: {
          id: true,
          floorNumber: true,
          _count: { select: { flats: true } },
        },
      },
    },
  });

  if (!building) {
    throw new ApiError(404, "Building not found");
  }

  return building;
}

export async function listBuildings() {
  return prisma.building.findMany({
    select: { id: true, name: true, totalFloors: true, heroImageUrl: true },
  });
}
