const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const UPLOADS = path.join(__dirname, 'uploads');

const files = [
  {
    src: path.join(ROOT, 'Screenshot from 2026-07-14 12-49-50.png'),
    dst: path.join(UPLOADS, 'floorplan_majestic.png'),
  },
  {
    src: path.join(ROOT, 'SALE JODI_06 and 07palacia.jpg'),
    dst: path.join(UPLOADS, 'floorplan_palacia.jpg'),
  }
];

files.forEach(({ src, dst }) => {
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dst);
    console.log(`Copied ${path.basename(src)} to uploads folder.`);
  } else {
    console.error(`File not found: ${src}`);
  }
});
