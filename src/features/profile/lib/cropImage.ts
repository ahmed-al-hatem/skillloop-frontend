/**
 * Square photo crop (design `ProfileMe`, «قص الصورة»). The image covers the square at zoom 1;
 * `dx` / `dy` move it in square units (0 = centered) and are clamped so it always fills the square.
 * The preview and the uploaded file are drawn by the same function, so what you see is what is saved.
 */
export type Crop = { zoom: number; dx: number; dy: number };

export const ZOOM_MIN = 1;
export const ZOOM_MAX = 3;
/** Side of the uploaded square, in pixels. */
export const OUTPUT_SIZE = 512;

/** Size of the image inside a 1×1 square at `zoom` (cover). */
function coverSize(image: HTMLImageElement, zoom: number) {
  const ratio = image.naturalWidth / image.naturalHeight;
  return ratio >= 1 ? { w: ratio * zoom, h: zoom } : { w: zoom, h: zoom / ratio };
}

/** Keeps the image covering the square after a move or a zoom. */
export function clampCrop(image: HTMLImageElement, { zoom, dx, dy }: Crop): Crop {
  const z = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom));
  const { w, h } = coverSize(image, z);
  const mx = (w - 1) / 2;
  const my = (h - 1) / 2;
  return { zoom: z, dx: Math.max(-mx, Math.min(mx, dx)), dy: Math.max(-my, Math.min(my, dy)) };
}

/** Draws the cropped square on a canvas of `size` × `size` pixels. */
export function drawCrop(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  crop: Crop,
  size: number,
) {
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) return;
  const { w, h } = coverSize(image, crop.zoom);
  const left = (1 - w) / 2 + crop.dx;
  const top = (1 - h) / 2 + crop.dy;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, left * size, top * size, w * size, h * size);
}

/** The cropped square as a JPEG file for `PUT /me/photo` (supported by every browser canvas). */
export function exportCrop(image: HTMLImageElement, crop: Crop): Promise<Blob> {
  const canvas = document.createElement('canvas');
  drawCrop(canvas, image, crop, OUTPUT_SIZE);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Crop failed'))),
      'image/jpeg',
      0.9,
    ),
  );
}

/** Loads a picked file into an image element. */
export function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image failed to load'));
    };
    image.src = url;
  });
}
