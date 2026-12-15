import { isEmbedded, parentOrigin } from '../../embed/messages';
import { IframeAdapter } from './IframeAdapter';
import { MockAdapter } from './MockAdapter';
import { StorefrontAdapter } from './StorefrontAdapter';
import type { CartPayload, ShopifyAdapter } from './ShopifyAdapter';

// Picks the right way to add to cart, depending on where the app is running.
// The Add to cart button calls this once and never needs to know which one it got.
export function createShopifyAdapter(onMock: (payload: CartPayload) => void): ShopifyAdapter {
  // 1. Inside an iframe on another website: send a message to the parent page
  if (isEmbedded && parentOrigin) return new IframeAdapter();

  // 2. Running on a Shopify store: the global "Shopify" object exists, so call the cart API
  if ((window as unknown as { Shopify?: unknown }).Shopify) return new StorefrontAdapter();

  // 3. Anything else (your local machine, the live demo): show the payload in a popup
  return new MockAdapter(onMock);
}