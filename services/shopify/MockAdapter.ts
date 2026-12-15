import type { CartPayload, ShopifyAdapter } from './ShopifyAdapter';

// A fake Shopify cart for the demo.
// Instead of talking to Shopify, it shows the payload on screen and in the console.
export class MockAdapter implements ShopifyAdapter {
  private onAdd: (payload: CartPayload) => void;

  constructor(onAdd: (payload: CartPayload) => void) {
    this.onAdd = onAdd;
  }

  async addToCart(payload: CartPayload): Promise<void> {
    console.info('[MockAdapter] add to cart', payload);
    this.onAdd(payload);
  }
}
