"use client";

const MAX_SIDE = 1600;

/** Shrinks a photo on the device before upload. Also drops its location data. */
export async function compressPhoto(file: File): Promise<Blob> {
  if (file.type && !file.type.startsWith("image/")) throw new Error("That file isn't a photo");
  if (file.size > 40 * 1024 * 1024) throw new Error("That photo is over 40 MB. Pick a smaller one.");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("This browser can't read that photo. Save it as a JPEG and try again.");
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("That photo couldn't be processed"))), "image/jpeg", 0.82),
  );
}
