/**
 * ==========================================================
 * SEED SCRIPT — 9 ANEMONE HEIGHTS
 * ==========================================================
 * This script is the reference implementation of the rule:
 *   "Floor-to-category mapping must never be hardcoded logic."
 *
 * It defines the categories ONCE as data (CATEGORY_DEFINITIONS),
 * then generates every Floor + Flat by reading that data. If the
 * business ever changes the split (e.g. luxury starts at floor 10,
 * or a 5th category is added), you only edit CATEGORY_DEFINITIONS —
 * no application code changes.
 * ==========================================================
 */

import { PrismaClient, Role, FlatStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const BUILDING_NAME = "9 Anemone Heights";
const TOTAL_FLOORS = 18;

// ----------------------------------------------------------
// CATEGORY DEFINITIONS — THE SINGLE SOURCE OF TRUTH
// ----------------------------------------------------------
// unitSuffixes are the last 1-2 digits appended to the floor
// number to form the flat number, e.g. floor 18 + suffix 1 -> "1801"
// ----------------------------------------------------------

const CATEGORY_DEFINITIONS = [
  {
    // Per architect's notebook: Smart Living floors 3–10
    // Suffixes per floor: 01,02,03,04,06,07 (suffix 05 = lift lobby, suffix 08 not used)
    name: "Smart Living",
    areaSqft: 1022.5,
    minFloor: 3,
    maxFloor: 10,
    unitSuffixes: [1, 2, 3, 4, 6, 7],
    colorHex: "#8C7A5B",
    sortOrder: 1,
    basePrice: 6500000,
  },
  {
    // Per architect's plan: suffixes 1, 2 → Imperial Jodi (e.g. 1201 & 1202 = 1 home)
    name: "Imperial",
    areaSqft: 2170,
    minFloor: 12,
    maxFloor: 18,
    unitSuffixes: [1, 2],
    colorHex: "#4B3A2A",
    sortOrder: 2,
    basePrice: 16500000,
  },
  {
    // Per architect's plan: suffixes 3, 4 → Majestic Jodi (e.g. 1203 & 1204 = 1 home)
    name: "Majestic",
    areaSqft: 1500,
    minFloor: 12,
    maxFloor: 18,
    unitSuffixes: [3, 4],
    colorHex: "#B08D57",
    sortOrder: 3,
    basePrice: 11000000,
  },
  {
    // Per architect's plan: suffixes 6, 7 → Palacia Jodi (e.g. 1206 & 1207 = 1 home)
    name: "Palacia",
    areaSqft: 2555,
    minFloor: 12,
    maxFloor: 18,
    unitSuffixes: [6, 7],
    colorHex: "#1F3D2B",
    sortOrder: 4,
    basePrice: 21000000,
  },
  // NOTE: suffix 5 is intentionally never assigned to any category
  // on any floor (non-sellable space — lift lobby / service shaft).
];

function formatFlatNumber(floorNumber: number, suffix: number): string {
  const paddedSuffix = suffix.toString().padStart(2, "0");
  return `${floorNumber}${paddedSuffix}`;
}

async function main() {
  console.log("Seeding 9 Anemone Heights...");

  // --- Admin + demo customer users ---
  const adminPasswordHash = await bcrypt.hash("Admin@123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@9anemoneheights.com" },
    update: {},
    create: {
      name: "Sales Admin",
      email: "admin@9anemoneheights.com",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  const customerPasswordHash = await bcrypt.hash("Customer@123", 10);
  const customerUser = await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: {
      name: "Demo Customer",
      email: "customer@example.com",
      passwordHash: customerPasswordHash,
      role: Role.CUSTOMER,
      customer: { create: { phone: "+91-9999999999" } },
    },
  });

  // --- Building ---
  const building = await prisma.building.upsert({
    where: { id: "seed-building-9ah" },
    update: {},
    create: {
      id: "seed-building-9ah",
      name: BUILDING_NAME,
      description: "A premium residential tower with 130 curated homes.",
      totalFloors: TOTAL_FLOORS,
      amenities: {
        create: [
          { name: "Garden", iconKey: "garden" },
          { name: "Entrance", iconKey: "entrance" },
          { name: "Parking", iconKey: "parking" },
          { name: "Rooftop", iconKey: "rooftop" },
          { name: "Club House", iconKey: "clubhouse" },
        ],
      },
    },
  });

  // --- Flat categories (the data-driven mapping) ---
  const createdCategories: Record<string, { id: string } & (typeof CATEGORY_DEFINITIONS)[number]> = {};

  for (const def of CATEGORY_DEFINITIONS) {
    const category = await prisma.flatCategory.create({
      data: {
        buildingId: building.id,
        name: def.name,
        areaSqft: def.areaSqft,
        minFloor: def.minFloor,
        maxFloor: def.maxFloor,
        unitSuffixes: def.unitSuffixes,
        colorHex: def.colorHex,
        sortOrder: def.sortOrder,
      },
    });
    createdCategories[def.name] = { ...def, id: category.id };
  }

  // --- Generate floors + flats purely from category data ---
  for (let floorNumber = 1; floorNumber <= TOTAL_FLOORS; floorNumber++) {
    const floor = await prisma.floor.create({
      data: {
        buildingId: building.id,
        floorNumber,
      },
    });

    // Find every category whose floor range includes this floor.
    const applicableCategories = Object.values(createdCategories).filter(
      (cat) => floorNumber >= cat.minFloor && floorNumber <= cat.maxFloor
    );

    for (const category of applicableCategories) {
      for (const suffix of category.unitSuffixes) {
        const flatNumber = formatFlatNumber(floorNumber, suffix);
        // Simple deterministic status distribution for demo data.
        const statusRoll = (floorNumber + suffix) % 5;
        const status =
          statusRoll === 0
            ? FlatStatus.SOLD
            : statusRoll === 1
            ? FlatStatus.RESERVED
            : FlatStatus.AVAILABLE;

        await prisma.flat.create({
          data: {
            floorId: floor.id,
            flatCategoryId: category.id,
            flatNumber,
            unitSuffix: suffix,
            areaSqft: category.areaSqft,
            configuration:
              category.name === "Smart Living" ? "2 BHK" : category.name === "Majestic" ? "3 BHK" : "4 BHK",
            price: category.basePrice + floorNumber * 15000, // simple floor premium
            status,
          },
        });
      }
    }
  }

  console.log("Seed complete.");
  console.log(`Admin login: admin@9anemoneheights.com / Admin@123`);
  console.log(`Customer login: customer@example.com / Customer@123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
