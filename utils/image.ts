// Shrinks an uploaded picture so huge photos don't slow down the editor or the 3D texture.
// Returns the picture as a data URL plus its new width and height.
export async function prepareImage(file: File, maxSize = 1600) {
  // Decode the file into a bitmap the browser can draw
  const bitmap = await createImageBitmap(file);

  // Work out how much to shrink. Never enlarge (ratio is at most 1).
  const ratio = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * ratio);
  const height = Math.round(bitmap.height * ratio);

  // Draw the picture at the smaller size on a hidden canvas
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  // Keep JPEG as JPEG (smaller). Everything else becomes PNG (keeps transparency).
  const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
  return { src: canvas.toDataURL(type, 0.88), width, height };
}