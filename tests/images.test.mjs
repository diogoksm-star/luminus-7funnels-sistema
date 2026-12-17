import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";

test("updated native image stack encodes and reads AVIF and WebP", async () => {
  const image = await sharp({ create: { width: 8, height: 8, channels: 3, background: "#C9A227" } }).png().toBuffer();
  for (const format of ["avif", "webp"]) {
    const encoded = await sharp(image).resize(4, 4).toFormat(format).toBuffer();
    const metadata = await sharp(encoded).metadata();
    assert.equal(metadata.width, 4);
    assert.equal(metadata.height, 4);
  }
});

test("updated SVG renderer handles trusted local artwork", async () => {
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#C9A227"/></svg>');
  const png = await sharp(svg).png().toBuffer();
  assert.equal((await sharp(png).metadata()).format, "png");
});
