import type { CartPayload, ShopifyAdapter } from './ShopifyAdapter';

// Used when the configurator runs directly on the Shopify store's own domain
// (for example as a theme section or app block).
// Here we can call Shopify's cart API ourselves.
export class StorefrontAdapter implements ShopifyAdapter {
  async addToCart({ variantId, quantity, properties }: CartPayload): Promise<void> {
    // Shopify's cart API wants the plain number, not the "gid://shopify/ProductVariant/123" form
    const numericId = Number(variantId.split('/').pop());

    const res = await fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ id: numericId, quantity, properties }] }),
    });

    if (!res.ok) throw new Error('Shopify add to cart failed');
  }
}