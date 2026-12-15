// The messages the configurator can send to the website that embeds it (the "parent page").
export type EmbedEventType =
  | 'READY'
  | 'CONFIG_CHANGED'
  | 'PRICE_UPDATED'
  | 'ADD_TO_CART'
  | 'RESIZE';

// Read settings from the iframe URL, for example:
// https://your-demo.com/?product=mug&parentOrigin=https://shop.example.com
const params = new URLSearchParams(window.location.search);

// True when this page is running inside an <iframe>
export const isEmbedded = window.self !== window.top;

// The address of the website that embeds us. Messages are only sent to this address.
export const parentOrigin = params.get('parentOrigin');

// Sends a message to the parent page
export function postToParent(type: EmbedEventType, payload?: unknown) {
  if (!isEmbedded || !parentOrigin) return; // never broadcast to "*"
  window.parent.postMessage({ source: 'configurator', type, payload }, parentOrigin);
}