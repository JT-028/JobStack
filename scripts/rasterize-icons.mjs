import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = path.resolve("public/icons");

function prepareSvg(fileName) {
  let svg = fs.readFileSync(path.join(dir, fileName), "utf8");
  if (!/fill=/.test(svg)) {
    svg = svg.replace("<svg ", '<svg fill="#0f172a" ');
  }
  return svg;
}

/** Circled mark — browser tab, PWA, apple-touch */
const circleSvg = prepareSvg("jobstack-icon-circle.svg");
/** Transparent mark — in-app sidebar logo */
const markSvg = prepareSvg("jobstack-icon.svg");

const sizes = [
  [192, "icon-192.png", false, "circle"],
  [512, "icon-512.png", false, "circle"],
  [180, "apple-touch-icon.png", false, "circle"],
  [512, "icon-512-maskable.png", true, "circle"],
  [32, "favicon-32.png", false, "circle"],
  [16, "favicon-16.png", false, "circle"],
  [128, "jobstack-mark.png", false, "mark"],
];

for (const [size, name, maskable, kind] of sizes) {
  const svg = kind === "mark" ? markSvg : circleSvg;
  const padding = Math.round(
    size * (maskable ? 0.12 : kind === "mark" ? 0.04 : 0.08),
  );
  const inner = size - padding * 2;
  const icon = await sharp(Buffer.from(svg))
    .resize(inner, inner, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: maskable
        ? { r: 15, g: 23, b: 42, alpha: 1 }
        : { r: 255, g: 255, b: 255, alpha: 0 },
    },
  })
    .composite([{ input: icon, left: padding, top: padding }])
    .png()
    .toFile(path.join(dir, name));

  console.log("wrote", name, `(${kind})`);
}

// App Router tab icon (preferred over legacy favicon.ico)
const appIconPath = path.resolve("src/app/icon.png");
await sharp(path.join(dir, "favicon-32.png")).resize(32, 32).png().toFile(appIconPath);
console.log("wrote", appIconPath);

// Replace Next default favicon.ico with a PNG-compatible 32px mark (browsers accept it)
const faviconPath = path.resolve("src/app/favicon.ico");
await sharp(path.join(dir, "favicon-32.png")).resize(32, 32).png().toFile(faviconPath);
console.log("wrote", faviconPath);
