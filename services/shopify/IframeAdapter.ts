import { postToParent } from '../../embed/messages';
import type { CartPayload, ShopifyAdapter } from './ShopifyAdapter';

// Used when the configurator is embedded inside another website with an <iframe>.
// It does not talk to Shopify itself. It sends the payload to the parent page,
// and the parent page (your Shopify theme) adds the item to the real cart.
export class IframeAdapter implements ShopifyAdapter {
  async addToCart(payload: CartPayload): Promise<void> {
    postToParent('ADD_TO_CART', payload);
  }
}