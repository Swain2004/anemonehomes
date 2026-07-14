const fs = require('fs');
const path = require('path');

const files = [
  {
    src: '/home/swain/Downloads/9-anemone-heights/Screenshot from 2026-07-14 12-49-50.png',
    dst: path.join(__dirname, 'uploads', 'floorplan_majestic.png'),
  },
  {
    src: '/home/swain/Downloads/9-anemone-heights/SALE JODI_06 and 07palacia.jpg',
    dst: path.join(__dirname, 'uploads', 'floorplan_palacia.jpg'),
  },
];

for (const { src, dst } of files) {
  fs.copyFileSync(src, dst);
  console.log('✓ Copied:', path.basename(dst), `(${(fs.statSync(dst).size / 1024).toFixed(0)} KB)`);
}
