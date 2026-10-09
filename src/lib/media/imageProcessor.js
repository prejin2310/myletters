import "server-only";

import sharp from "sharp";

export const MAX_SOURCE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_EDGE = 1600;
export const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);

function isHeic(fileType, fileName) {
  return fileType === "image/heic" || fileType === "image/heif" || /\.(heic|heif)$/i.test(fileName || "");
}

function detectInputType(file) {
  const type = (file.type || "").toLowerCase();
  if (ACCEPTED_IMAGE_TYPES.has(type)) return type;
  if (/\.(jpe?g)$/i.test(file.name || "")) return "image/jpeg";
  if (/\.png$/i.test(file.name || "")) return "image/png";
  if (/\.webp$/i.test(file.name || "")) return "image/webp";
  if (/\.(heic|heif)$/i.test(file.name || "")) return "image/heic";
  return "";
}

async function decodeSource(buffer, type, name) {
  if (!isHeic(type, name)) return buffer;
  const heicConverter = await import("heic-convert");
  const convert = heicConverter.default || heicConverter;
  return globalThis.Buffer.from(await convert({ buffer, format: "JPEG", quality: 1 }));
}

export async function optimizeImage({ buffer, type, name }) {
  const inputType = detectInputType({ type, name });
  if (!inputType) throw new Error("UNSUPPORTED_IMAGE");
  if (buffer.byteLength > MAX_SOURCE_BYTES) throw new Error("IMAGE_TOO_LARGE");

  let source;
  try {
    source = await decodeSource(buffer, inputType, name);
  } catch {
    throw new Error("IMAGE_PROCESSING_FAILED");
  }

  try {
    const sourceImage = sharp(source, { limitInputPixels: 40_000_000 });
    const metadata = await sourceImage.metadata();
    if (!metadata.width || !metadata.height) throw new Error("IMAGE_PROCESSING_FAILED");
    const image = sourceImage.rotate().resize({ width: MAX_IMAGE_EDGE, height: MAX_IMAGE_EDGE, fit: "inside", withoutEnlargement: true });
    let quality = 85;
    let output = await image.webp({ quality }).toBuffer();
    for (const nextQuality of [82, 78]) {
      if (output.byteLength <= 500 * 1024) break;
      quality = nextQuality;
      output = await image.webp({ quality }).toBuffer();
    }
    const finalMetadata = await sharp(output).metadata();
    return { buffer: output, width: finalMetadata.width, height: finalMetadata.height, size: output.byteLength, mimeType: "image/webp", sourceType: inputType, quality };
  } catch {
    throw new Error("IMAGE_PROCESSING_FAILED");
  }
}
