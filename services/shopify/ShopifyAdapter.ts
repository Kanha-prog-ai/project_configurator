import type { Configuration, PriceQuote, ProductDefinition } from '../../core/types';

// What we send to Shopify when the customer clicks "Add to cart"
export interface CartPayload {
  variantId: string;
  quantity: number;
  expectedTotal: number; // lets the backend / Cart Transform verify the price
  properties: Record<string, string>; // extra data attached to the cart line
}

// The contract for "how do we get this into a Shopify cart?"
// Different places the app runs need different ways, but they all follow this rule.
export interface ShopifyAdapter {
  addToCart(payload: CartPayload): Promise<void>;
}

interface PayloadArgs {
  product: ProductDefinition;
  config: Configuration; // image src values must already be hosted URLs
  quote: PriceQuote;
  previewUrl: string;
  pdfUrl: string;
  orderRef: string;
}

// Builds the exact data Shopify receives
export function buildCartPayload(a: PayloadArgs): CartPayload {
  // Property names starting with "_" are hidden from the customer at checkout,
  // but still saved on the order for your team and your systems.
  const properties: Record<string, string> = {
    _config: JSON.stringify(a.config),
    _quote: JSON.stringify(a.quote),
    _order_ref: a.orderRef,
    _preview_url: a.previewUrl,
    _production_pdf: a.pdfUrl,
  };

  // Visible summary lines the customer sees in the cart
  for (const def of a.product.sections) {
    const sec = a.config.sections[def.id];
    const variant = def.variants.find((v) => v.id === sec.variantId);
    properties[def.label] = `${variant?.label ?? sec.variantId}, ${sec.color}, ${sec.layers.length} layer(s)`;
  }

  return {
    variantId: a.product.shopifyVariantId ?? '',
    quantity: 1,
    expectedTotal: a.quote.total,
    properties,
  };
}