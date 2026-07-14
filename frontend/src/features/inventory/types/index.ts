export type FlatStatus = "AVAILABLE" | "RESERVED" | "SOLD";

export interface FlatCategory {
  id: string;
  name: string;
  areaSqft: number;
  minFloor: number;
  maxFloor: number;
  unitSuffixes: number[];
  colorHex: string | null;
}

export interface Flat {
  id: string;
  flatNumber: string;
  unitSuffix: number;
  areaSqft: number;
  configuration: string | null;
  price: string;
  status: FlatStatus;
  flatCategory: FlatCategory;
}

export interface FloorCategoryGroup {
  categoryId: string;
  name: string;
  colorHex: string | null;
  flats: Flat[];
}

export interface FloorDetail {
  floorNumber: number;
  categories: FloorCategoryGroup[];
}

export interface FloorSummary {
  id: string;
  floorNumber: number;
  _count: { flats: number };
}
