import type { Configuration } from '../../core/types';

// The contract for "where do uploaded files go?"
// The app only calls upload(). It doesn't care if the file ends up in S3, Shopify Files, or memory.
export interface AssetService {
  upload(blob: Blob, filename: string): Promise<string>; // returns a URL
}

// Mock version: turns the file into a temporary URL that lives as long as the browser tab.
// A real version would send the file to S3 / Shopify Files / your backend and return its public URL.
export class MockAssetService implements AssetService {
  async upload(blob: Blob): Promise<string> {
    return URL.createObjectURL(blob);
  }
}

// The one instance the app uses. Replace MockAssetService here to go live.
export const assets: AssetService = new MockAssetService();

// While editing, uploaded images are stored as huge "data:" strings.
// Before sending the order to Shopify we upload each image and swap the string for a short URL.
export async function uploadConfigAssets(
  config: Configuration,
  service: AssetService
): Promise<Configuration> {
  const sections: Configuration['sections'] = {};

  for (const [id, sec] of Object.entries(config.sections)) {
    const layers = await Promise.all(
      sec.layers.map(async (layer) => {
        if (layer.type !== 'image' || !layer.src.startsWith('data:')) return layer;
        const blob = await (await fetch(layer.src)).blob();
        const url = await service.upload(blob, `${layer.id}.png`);
        return { ...layer, src: url };
      })
    );
    sections[id] = { ...sec, layers };
  }

  return { ...config, sections };
}