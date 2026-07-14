import { useQuery } from "@tanstack/react-query";
import { floorsApi, flatsApi, buildingsApi } from "@/api/endpoints";
import { FloorDetail, FloorSummary } from "../types";

export function useBuildingOverview(buildingId: string) {
  return useQuery({
    queryKey: ["building", buildingId],
    queryFn: () => buildingsApi.overview(buildingId),
    enabled: !!buildingId,
  });
}

export function useFloorList(buildingId: string) {
  return useQuery<FloorSummary[]>({
    queryKey: ["floors", buildingId],
    queryFn: () => floorsApi.list(buildingId),
    enabled: !!buildingId,
  });
}

export function useFloorDetail(buildingId: string, floorNumber: number) {
  return useQuery<FloorDetail>({
    queryKey: ["floor", buildingId, floorNumber],
    queryFn: () => floorsApi.detail(buildingId, floorNumber),
    enabled: !!buildingId && !!floorNumber,
  });
}

export function useFlatDetail(flatId: string) {
  return useQuery({
    queryKey: ["flat", flatId],
    queryFn: () => flatsApi.detail(flatId),
    enabled: !!flatId,
  });
}

export function useCategoryFlats(buildingId: string, categoryId?: string) {
  return useQuery({
    queryKey: ["flats", buildingId, { categoryId }],
    queryFn: () => flatsApi.search(buildingId, { categoryId }),
    enabled: !!buildingId && !!categoryId,
  });
}
