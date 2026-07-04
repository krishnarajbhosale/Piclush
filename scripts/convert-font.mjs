/**
 * Convert a TTF font to the three.js typeface.json format (facetype.js-compatible)
 * for use with drei's <Text3D>. Only the glyphs actually used by the hero
 * wordmark are exported, keeping the JSON tiny.
 *
 * Usage:  node scripts/convert-font.mjs <input.ttf> <output.typeface.json> [chars]
 * e.g.    node scripts/convert-font.mjs baloo2-800.ttf src/assets/baloo2-extrabold.typeface.json piclush
 * (the JSON is bundled via import in HeroScene.jsx — no runtime fetch)
 */
import { readFileSync, writeFileSync } from "node:fs";
import opentype from "opentype.js";

const [, , inFile, outFile, chars = "piclush"] = process.argv;
if (!inFile || !outFile) {
  console.error("Usage: node scripts/convert-font.mjs <input.ttf> <output.typeface.json> [chars]");
  process.exit(1);
}

const font = opentype.parse(readFileSync(inFile).buffer);
const RESOLUTION = 1000;
const scale = RESOLUTION / font.unitsPerEm;
const r = (v) => Math.round(v * scale);

const glyphs = {};
for (const ch of new Set(chars)) {
  const glyph = font.charToGlyph(ch);
  if (!glyph || glyph.index === 0) {
    console.warn(`No glyph for "${ch}" — skipped`);
    continue;
  }
  // glyph.path is in raw font units, y-up — exactly what typeface.json expects.
  const parts = [];
  for (const cmd of glyph.path.commands) {
    switch (cmd.type) {
      case "M":
        parts.push("m", r(cmd.x), r(cmd.y));
        break;
      case "L":
        parts.push("l", r(cmd.x), r(cmd.y));
        break;
      case "Q":
        // typeface format order: end point first, then control point
        parts.push("q", r(cmd.x), r(cmd.y), r(cmd.x1), r(cmd.y1));
        break;
      case "C":
        parts.push("b", r(cmd.x), r(cmd.y), r(cmd.x1), r(cmd.y1), r(cmd.x2), r(cmd.y2));
        break;
      case "Z":
        break; // three's FontLoader closes contours implicitly on the next moveTo
    }
  }
  const { x1, x2 } = glyph.getBoundingBox
    ? { x1: glyph.getBoundingBox().x1, x2: glyph.getBoundingBox().x2 }
    : { x1: glyph.xMin ?? 0, x2: glyph.xMax ?? glyph.advanceWidth };
  glyphs[ch] = {
    ha: r(glyph.advanceWidth),
    x_min: r(x1),
    x_max: r(x2),
    o: parts.join(" ") + " ",
  };
}

const json = {
  glyphs,
  familyName: font.names.fontFamily?.en ?? "Converted",
  ascender: r(font.ascender),
  descender: r(font.descender),
  underlinePosition: r(font.tables.post?.underlinePosition ?? -100),
  underlineThickness: r(font.tables.post?.underlineThickness ?? 50),
  boundingBox: {
    xMin: r(font.tables.head.xMin),
    xMax: r(font.tables.head.xMax),
    yMin: r(font.tables.head.yMin),
    yMax: r(font.tables.head.yMax),
  },
  resolution: RESOLUTION,
  original_font_information: { format: 0, fontFamily: font.names.fontFamily?.en },
  cssFontWeight: "800",
  cssFontStyle: "normal",
};

writeFileSync(outFile, JSON.stringify(json));
console.log(`Wrote ${outFile} with glyphs: ${Object.keys(glyphs).join(", ")}`);
