import { useQuery } from "@tanstack/react-query";
import { buildingsApi } from "@/api/endpoints";

/**
 * Resolves the building to show. Today there is only one building,
 * but this avoids hardcoding its ID anywhere in the UI — when a
 * second building is introduced, this hook (or a picker built on
 * top of buildingsApi.list) is the only place that needs to change.
 */
export function useCurrentBuilding() {
  const query = useQuery({
    queryKey: ["buildings", "list"],
    queryFn: () => buildingsApi.list(),
  });

  const building = query.data?.[0];
  return { building, isLoading: query.isLoading, error: query.error };
}
