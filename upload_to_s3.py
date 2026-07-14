"""
Upload all project assets (images, videos, brochure) to the S3 bucket 'anemone-homes'.
Run: python3 upload_to_s3.py
"""
import boto3
import os
import mimetypes

# ─── S3 Configuration ─────────────────────────────────────────────────────────
s3 = boto3.client(
    "s3",
    aws_access_key_id=os.environ.get("AWS_ACCESS_KEY_ID", "YOUR_ACCESS_KEY"),
    aws_secret_access_key=os.environ.get("AWS_SECRET_ACCESS_KEY", "YOUR_SECRET_KEY"),
    region_name="ap-south-1",
)

BUCKET = "anemone-homes"
PROJECT_ROOT = os.path.dirname(os.path.abspath(__file__))

# ─── Files to upload ──────────────────────────────────────────────────────────
# Map: local path (relative to project root) → S3 key
UPLOAD_MAP = {
    # Frontend assets (images used in the app)
    "frontend/assets/hero.png":           "assets/images/hero.png",
    "frontend/assets/building.jpg":       "assets/images/building.jpg",
    "frontend/assets/infographic.jpg":    "assets/images/infographic.jpg",
    "frontend/assets/logo.jpg":           "assets/images/logo.jpg",
    "frontend/assets/sky.png":            "assets/images/sky.png",
    "frontend/assets/features.jpg":       "assets/images/features.jpg",
    "frontend/assets/QQQ.png":            "assets/images/QQQ.png",

    # Backend uploads (floor plans, brochure)
    "backend/uploads/brochure.pdf":             "assets/documents/brochure.pdf",
    "backend/uploads/floorplan_imperial.jpg":   "assets/floorplans/floorplan_imperial.jpg",
    "backend/uploads/floorplan_majestic.png":   "assets/floorplans/floorplan_majestic.png",
    "backend/uploads/floorplan_palacia.jpg":    "assets/floorplans/floorplan_palacia.jpg",

    # Project-root videos
    "3 BHK Jodi Tour.mp4":                     "assets/videos/3_BHK_Jodi_Tour.mp4",
    "3 BHK Tour.mp4":                           "assets/videos/3_BHK_Tour.mp4",
    "4 BHK 01 + 02 Jodi Tour.mp4":             "assets/videos/4_BHK_01_02_Jodi_Tour.mp4",
    "4 BHK 05 + 06 Jodi Tour.mp4":             "assets/videos/4_BHK_05_06_Jodi_Tour.mp4",
    "9 Anemone Video updated 13062026.mp4":     "assets/videos/9_Anemone_Main_Video.mp4",

    # Project-root images
    "Anemone Brochure Final-A3-low_1541.pdf":   "assets/documents/brochure_a3.pdf",
    "SALE JODI_01 and 02_imperial.jpg":         "assets/images/jodi_01_02_imperial.jpg",
    "SALE JODI_06 and 07palacia.jpg":           "assets/images/jodi_06_07_palacia.jpg",
    "about-left.jpg":                           "assets/images/about-left.jpg",
    "timeline1.jpg":                            "assets/images/timeline1.jpg",
}


def upload_file(local_path, s3_key):
    """Upload a single file to S3 with proper Content-Type."""
    if not os.path.exists(local_path):
        print(f"  ⚠ SKIP (not found): {local_path}")
        return False

    content_type, _ = mimetypes.guess_type(local_path)
    extra_args = {}
    if content_type:
        extra_args["ContentType"] = content_type

    file_size_mb = os.path.getsize(local_path) / (1024 * 1024)
    print(f"  ↑ Uploading {os.path.basename(local_path)} ({file_size_mb:.1f} MB) → s3://{BUCKET}/{s3_key}")

    try:
        s3.upload_file(local_path, BUCKET, s3_key, ExtraArgs=extra_args)
        print(f"  ✓ Done: {s3_key}")
        return True
    except Exception as e:
        print(f"  ✗ FAILED: {e}")
        return False


def main():
    print(f"═══ Uploading assets to S3 bucket: {BUCKET} ═══\n")

    # First, verify bucket access
    try:
        s3.head_bucket(Bucket=BUCKET)
        print(f"✓ Bucket '{BUCKET}' is accessible.\n")
    except Exception as e:
        print(f"✗ Cannot access bucket '{BUCKET}': {e}")
        return

    success = 0
    failed = 0
    skipped = 0

    for local_rel, s3_key in UPLOAD_MAP.items():
        local_abs = os.path.join(PROJECT_ROOT, local_rel)
        if not os.path.exists(local_abs):
            print(f"  ⚠ SKIP: {local_rel} (file not found)")
            skipped += 1
            continue
        if upload_file(local_abs, s3_key):
            success += 1
        else:
            failed += 1

    print(f"\n═══ Upload Summary ═══")
    print(f"  ✓ Uploaded: {success}")
    print(f"  ✗ Failed:   {failed}")
    print(f"  ⚠ Skipped:  {skipped}")
    print(f"\nS3 Base URL: https://{BUCKET}.s3.ap-south-1.amazonaws.com/")


if __name__ == "__main__":
    main()
