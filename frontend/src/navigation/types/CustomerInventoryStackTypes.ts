import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RouteProp } from "@react-navigation/native";

/**
 * Customer Inventory navigation hierarchy
 *
 * CustomerDashboard  (hotspot presentation)
 *      ↓
 * ApartmentCategory  (overview of one category: floors, area, description)
 *      ↓
 * FloorSelection     (pick a floor within that category)
 *      ↓
 * FlatSelection      (flat grid for that floor × category)
 *      ↓
 * FlatDetails        (individual flat detail)
 *
 * Rules:
 *  - Every param is typed. Nothing is inferred at runtime from loose strings.
 *  - Downstream screens receive exactly what they need; they fetch nothing
 *    they could not compute themselves from the params.
 *  - Adding a new level means: define params here → create screen → register in navigator.
 *    No other files change.
 */
export type CustomerInventoryStackParamList = {
  /** Landing hotspot presentation — no params */
  CustomerDashboard: undefined;

  /**
   * Category overview screen.
   * categoryName is all that is known from the dashboard popup.
   * The screen itself resolves categoryId + floor range from the API.
   */
  ApartmentCategory: {
    categoryName: string; // e.g. "Majestic"
  };

  /**
   * Floor picker within a resolved category.
   * Params are populated by ApartmentCategoryScreen after API resolution.
   */
  FloorSelection: {
    categoryName: string;
    categoryId: string;
    buildingId: string;
    minFloor: number;
    maxFloor: number;
  };

  /**
   * Flat grid for a single floor × category combination.
   * Params populated by FloorSelectionScreen.
   */
  FlatSelection: {
    categoryName: string;
    categoryId: string;
    buildingId: string;
    floorNumber: number;
  };

  /**
   * Individual flat detail view.
   * Params populated by FlatSelectionScreen (or any list that knows flatId).
   */
  FlatDetails: {
    flatId: string;
  };
};

// ─── Convenience type aliases ─────────────────────────────────────────────────

/** Typed navigation prop — use in any screen inside this stack */
export type CustomerInventoryNavigation =
  NativeStackNavigationProp<CustomerInventoryStackParamList>;

/** Typed route prop helpers */
export type ApartmentCategoryRoute = RouteProp<
  CustomerInventoryStackParamList,
  "ApartmentCategory"
>;
export type FloorSelectionRoute = RouteProp<
  CustomerInventoryStackParamList,
  "FloorSelection"
>;
export type FlatSelectionRoute = RouteProp<
  CustomerInventoryStackParamList,
  "FlatSelection"
>;
export type FlatDetailsRoute = RouteProp<
  CustomerInventoryStackParamList,
  "FlatDetails"
>;
