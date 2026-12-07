import api from "./client.js";

// Shrinks a photo in the browser first (phone photos are often 5 MB or more).
// The result is a JPEG of at most `maxSide` pixels on its longest side.
export async function compressImage(file, maxSide = 1000, quality = 0.8) {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    return blob || file;
  } catch {
    return file; // if the browser cannot decode it, send the original
  }
}

// POST /uploads/images (multipart, field "file") -> { url }
export async function uploadImage(file) {
  const blob = await compressImage(file);
  const form = new FormData();
  form.append("file", blob, "image.jpg");
  const res = await api.post("/uploads/images", form);
  return res.data.url;
}
