const MAX_SIDE = 1000;
const QUALITY = 0.8;

/** Shrinks a photo in the browser before upload: longest side 1000px, WebP (JPEG where the browser can't write WebP). */
export async function compressImage(file: File): Promise<File> {
  // "from-image" keeps phone photos the right way up
  const img = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error(`Couldn't read ${file.name}. Use a JPG, PNG or WebP photo.`);
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();

  const encode = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, QUALITY));
  let blob = await encode("image/webp");
  if (blob?.type !== "image/webp") {
    // Safari hands back a PNG here. JPEG has no transparency, so put white behind the photo.
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    blob = await encode("image/jpeg");
  }
  if (!blob) throw new Error(`Couldn't compress ${file.name}`);

  // already small: keep the original
  if (scale === 1 && blob.size >= file.size && /^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  return new File([blob], `${file.name.replace(/\.[^.]*$/, "")}.${ext}`, { type: blob.type });
}
