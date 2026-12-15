import type { ImageLayer, SectionConfig, SectionDefinition } from '../core/types';

// Remember images we already loaded, so we never download or decode the same one twice
const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  let cached = imageCache.get(src);
  if (!cached) {
    cached = new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => {
        imageCache.delete(src);
        reject(new Error('Image failed to load'));
      };
      img.src = src;
    });
    imageCache.set(src, cached);
  }
  return cached;
}

// Default size of an image layer: fits inside 40% of the width and 60% of the height.
// The 2D editor uses this same function, so both views show the same size.
export function baseImageScale(areaW: number, areaH: number, imgW: number, imgH: number) {
  return Math.min((areaW * 0.4) / imgW, (areaH * 0.6) / imgH);
}

// Draws one section (background color + all layers) onto a canvas.
// The 3D texture and the PDF both come from this one function.
export async function renderSection(
  canvas: HTMLCanvasElement,
  def: SectionDefinition,
  cfg: SectionConfig
) {
  // Load every image first, then draw everything in one go
  const images = new Map<string, HTMLImageElement>();
  const imageLayers = cfg.layers.filter((l): l is ImageLayer => l.type === 'image');
  await Promise.all(
    imageLayers.map(async (l) => {
      try {
        images.set(l.id, await loadImage(l.src));
      } catch {
        // skip images that fail to load
      }
    })
  );

  const { width: W, height: H } = def.printArea;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Background color of the section
  ctx.fillStyle = cfg.color;
  ctx.fillRect(0, 0, W, H);

  // Draw layers from back to front
  const ordered = [...cfg.layers].sort((a, b) => a.zIndex - b.zIndex);
  for (const layer of ordered) {
    ctx.save();
    ctx.translate(layer.x * W, layer.y * H);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.scale(layer.scale, layer.scale);

    if (layer.type === 'text') {
      ctx.fillStyle = layer.color;
      ctx.font = `${layer.fontSize * H}px ${layer.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.text, 0, 0);
    } else {
      const img = images.get(layer.id);
      if (img) {
        const k = baseImageScale(W, H, img.width, img.height);
        const w = img.width * k;
        const h = img.height * k;
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
      }
    }
    ctx.restore();
  }
}

// Same drawing, returned as a PNG data URL (used by the PDF generator)
export async function renderSectionToDataUrl(def: SectionDefinition, cfg: SectionConfig) {
  const canvas = document.createElement('canvas');
  await renderSection(canvas, def, cfg);
  return canvas.toDataURL('image/png');
}