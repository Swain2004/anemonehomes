/**
 * ─── S3 Asset Configuration ──────────────────────────────────────────────────
 *
 * Centralized configuration for all assets served from the
 * "anemone-homes" S3 bucket (ap-south-1).
 *
 * Usage:
 *   import { S3_ASSETS } from "@/config/s3Assets";
 *   <Image source={{ uri: S3_ASSETS.images.hero }} />
 */

const S3_BASE = "https://anemone-homes.s3.ap-south-1.amazonaws.com";

// ── Images ────────────────────────────────────────────────────────────────────
export const S3_IMAGES = {
  hero:          `${S3_BASE}/assets/images/hero.png`,
  building:      `${S3_BASE}/assets/images/building.jpg`,
  infographic:   `${S3_BASE}/assets/images/infographic.jpg`,
  logo:          `${S3_BASE}/assets/images/logo.jpg`,
  sky:           `${S3_BASE}/assets/images/sky.png`,
  features:      `${S3_BASE}/assets/images/features.jpg`,
  aboutLeft:     `${S3_BASE}/assets/images/about-left.jpg`,
  timeline1:     `${S3_BASE}/assets/images/timeline1.jpg`,
  jodiImperial:  `${S3_BASE}/assets/images/jodi_01_02_imperial.jpg`,
  jodiPalacia:   `${S3_BASE}/assets/images/jodi_06_07_palacia.jpg`,
} as const;

// ── Floor Plans ───────────────────────────────────────────────────────────────
export const S3_FLOORPLANS: Record<string, string> = {
  Imperial:  `${S3_BASE}/assets/floorplans/floorplan_imperial.jpg`,
  Majestic:  `${S3_BASE}/assets/floorplans/floorplan_majestic.png`,
  Palacia:   `${S3_BASE}/assets/floorplans/floorplan_palacia.jpg`,
} as const;

// ── Documents ─────────────────────────────────────────────────────────────────
export const S3_DOCUMENTS = {
  brochure:    `${S3_BASE}/assets/documents/brochure.pdf`,
  brochureA3:  `${S3_BASE}/assets/documents/brochure_a3.pdf`,
} as const;

// ── Videos ────────────────────────────────────────────────────────────────────
export const S3_VIDEOS = {
  mainVideo:       `${S3_BASE}/assets/videos/9_Anemone_Main_Video.mp4`,
  bhk3Tour:        `${S3_BASE}/assets/videos/3_BHK_Tour.mp4`,
  bhk3JodiTour:    `${S3_BASE}/assets/videos/3_BHK_Jodi_Tour.mp4`,
  bhk4_01_02Tour:  `${S3_BASE}/assets/videos/4_BHK_01_02_Jodi_Tour.mp4`,
  bhk4_05_06Tour:  `${S3_BASE}/assets/videos/4_BHK_05_06_Jodi_Tour.mp4`,
  building3d:      `${S3_BASE}/assets/videos/building_3d_visualization.mp4`,
} as const;

// ── Category → Video mapping ─────────────────────────────────────────────────
// Maps each flat category to its specific video tour on S3.
export const S3_CATEGORY_VIDEOS: Record<string, string> = {
  "Smart Living": S3_VIDEOS.bhk3Tour,         // 3 BHK Tour
  "Majestic":     S3_VIDEOS.bhk3JodiTour,      // 3 BHK Jodi Tour
  "Imperial":     S3_VIDEOS.bhk4_01_02Tour,    // 4 BHK 01+02 Jodi Tour
  "Palacia":      S3_VIDEOS.bhk4_05_06Tour,    // 4 BHK 05+06 Jodi Tour
};

// ── Combined export ───────────────────────────────────────────────────────────
export const S3_ASSETS = {
  images:     S3_IMAGES,
  floorplans: S3_FLOORPLANS,
  documents:  S3_DOCUMENTS,
  videos:     S3_VIDEOS,
  baseUrl:    S3_BASE,
} as const;
