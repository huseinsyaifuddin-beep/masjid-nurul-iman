export const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export function imageMime(file: File) {
  const extension = file.name.split(".").at(-1)?.toLowerCase();
  return file.type || ({ png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif" } as Record<string, string>)[extension || ""] || "";
}

export function validateImageFile(file: File) {
  if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(imageMime(file))) throw new Error("Gunakan PNG, JPG, WebP, atau GIF. Jika foto berupa HEIC, ekspor sebagai JPG terlebih dahulu.");
  if (file.size > MAX_SOURCE_BYTES) throw new Error("File dari laptop maksimal 20 MB. Pilih file yang lebih kecil.");
  if (!file.size) throw new Error("File gambar kosong. Pilih file lain.");
}

export async function decodeImageFile(file: File) {
  validateImageFile(file);
  try {
    const bitmap = await createImageBitmap(file);
    return { image: bitmap as CanvasImageSource, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  } catch {
    const url = URL.createObjectURL(file), image = new Image();
    try {
      image.src = url;
      await image.decode();
      return { image: image as CanvasImageSource, width: image.naturalWidth, height: image.naturalHeight, close: () => URL.revokeObjectURL(url) };
    } catch {
      URL.revokeObjectURL(url);
      throw new Error("File tidak dapat dibaca sebagai gambar. Coba simpan ulang sebagai JPG atau PNG.");
    }
  }
}

export function imagePlacement(imageWidth: number, imageHeight: number, frameWidth: number, frameHeight: number, mode: "cover" | "contain", zoom: number, x: number, y: number) {
  const scale = (mode === "cover" ? Math.max : Math.min)(frameWidth / imageWidth, frameHeight / imageHeight) * zoom;
  const width = imageWidth * scale, height = imageHeight * scale;
  const limitX = Math.abs(width - frameWidth) / 2, limitY = Math.abs(height - frameHeight) / 2;
  return { width, height, left: (frameWidth - width) / 2 + Math.max(-1, Math.min(1, x)) * limitX, top: (frameHeight - height) / 2 + Math.max(-1, Math.min(1, y)) * limitY, limitX, limitY };
}

export async function canvasImageFile(canvas: HTMLCanvasElement, name: string) {
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("Gambar belum dapat diproses. Coba gambar lain.")), "image/webp", .9));
  if (blob.size > MAX_UPLOAD_BYTES) throw new Error("Hasil gambar masih melebihi 5 MB. Pilih ukuran hasil yang lebih kecil.");
  return new File([blob], `${name.replace(/\.[^.]+$/, "") || "gambar"}-disesuaikan.${blob.type === "image/png" ? "png" : "webp"}`, { type: blob.type });
}

export async function compactLocalImage(file: File) {
  const decoded = await decodeImageFile(file);
  try {
    const canvas = document.createElement("canvas"), context = canvas.getContext("2d");
    if (!context) throw new Error("Browser tidak mendukung pemrosesan gambar.");
    let maxSide = 1400;
    for (let attempt = 0; attempt < 5; attempt++) {
      const scale = Math.min(1, maxSide / Math.max(decoded.width, decoded.height));
      canvas.width = Math.max(1, Math.round(decoded.width * scale)); canvas.height = Math.max(1, Math.round(decoded.height * scale));
      context.drawImage(decoded.image, 0, 0, canvas.width, canvas.height);
      // Keep small PNGs lossless; WebP also preserves transparency when compression is needed.
      if (attempt === 0 && imageMime(file) === "image/png") { const png = canvas.toDataURL("image/png"); if (png.length <= 600_000) return png; }
      for (const quality of [.86, .72, .58]) { const url = canvas.toDataURL("image/webp", quality); if (url.length <= 600_000) return url; }
      maxSide = Math.round(maxSide * .8);
    }
    throw new Error("Gambar belum dapat diperkecil untuk mode lokal. Coba foto yang lebih sederhana atau berukuran lebih kecil.");
  } finally { decoded.close(); }
}
