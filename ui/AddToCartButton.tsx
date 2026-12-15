import { useMemo, useState } from 'react';
import { useConfigurator } from '../core/store';
import { stripAssets } from '../core/config';
import { pricing } from '../services/pricing';
import { assets, uploadConfigAssets } from '../services/assets/AssetService';
import { createShopifyAdapter } from '../services/shopify';
import { buildCartPayload } from '../services/shopify/ShopifyAdapter';
import type { CartPayload } from '../services/shopify/ShopifyAdapter';
import { renderSectionToDataUrl } from '../render/renderSection';
import { previewBridge } from '../preview3d/bridge';

interface Props {
  onMock: (payload: CartPayload) => void;
}

export default function AddToCartButton({ onMock }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Picks mock / iframe / storefront adapter once
  const adapter = useMemo(() => createShopifyAdapter(onMock), [onMock]);

  const handleClick = async () => {
    setBusy(true);
    setError(null);

    try {
      const { product, config } = useConfigurator.getState();

      // 1. Ask for the price again right now. The preview price is never trusted.
      const quote = await pricing.quote(product.id, stripAssets(config));

      // 2. Upload the customer's images and replace the long data strings with short URLs
      const hostedConfig = await uploadConfigAssets(config, assets);

      // 3. Collect the pictures the PDF needs
      const orderRef = `CFG-${Date.now().toString(36).toUpperCase()}`;
      const preview3d = previewBridge.capture?.() ?? '';
      const sectionImages: Record<string, string> = {};
      for (const def of product.sections) {
        sectionImages[def.id] = await renderSectionToDataUrl(def, config.sections[def.id]);
      }

      // 4. Build the production PDF (the PDF code loads only now)
      const { generateSummaryPdf } = await import('../services/pdf/generateSummaryPdf');
      const pdf = await generateSummaryPdf({
        product,
        config: hostedConfig,
        quote,
        orderRef,
        preview3d,
        sectionImages,
      });

      // 5. Upload the PDF and the preview picture
      const pdfUrl = await assets.upload(pdf, `${orderRef}.pdf`);
      const previewBlob = preview3d ? await (await fetch(preview3d)).blob() : new Blob();
      const previewUrl = await assets.upload(previewBlob, `${orderRef}.png`);

      // 6. Send everything to Shopify through the adapter
      await adapter.addToCart(
        buildCartPayload({ product, config: hostedConfig, quote, previewUrl, pdfUrl, orderRef })
      );
    } catch (e) {
      console.error(e);
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <button className="primary" onClick={handleClick} disabled={busy}>
        {busy ? 'Preparing your design...' : 'Add to cart'}
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}