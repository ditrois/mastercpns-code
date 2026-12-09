// Generates PWA icons from an inline SVG
import sharp from "sharp";
import { writeFileSync } from "fs";

// MasterCPNS icon: green rounded square with "M" letter
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="#58cc02"/>
  <rect width="512" height="512" rx="96" fill="url(#g)"/>
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.15"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.08"/>
    </linearGradient>
  </defs>
  <text x="256" y="356" font-family="Arial Black, sans-serif" font-size="320" font-weight="900" text-anchor="middle" fill="white">M</text>
</svg>`;

const svgBuf = Buffer.from(svgIcon);

const sizes = [
  { size: 192, name: "icon-192.png" },
  { size: 512, name: "icon-512.png" },
  { size: 180, name: "apple-touch-icon.png" },
  { size: 32,  name: "favicon-32.png" },
];

for (const { size, name } of sizes) {
  const out = `public/${name}`;
  await sharp(svgBuf).resize(size, size).png().toFile(out);
  console.log(`✓ ${out}`);
}

// Also overwrite favicon.ico with a 32px version
const ico = await sharp(svgBuf).resize(32, 32).png().toBuffer();
writeFileSync("public/favicon.ico", ico);
console.log("✓ public/favicon.ico");
