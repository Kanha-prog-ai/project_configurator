import { HttpPricingService } from './HttpPricingService';
import { MockPricingService } from './MockPricingService';
import type { PricingService } from './PricingService';

// This is the ONE place that decides which pricing service the app uses.
// If VITE_PRICING_API_URL is set (for example "/api"), the real HTTP service is used.
// If it is not set, the in-browser mock is used.
const apiUrl = import.meta.env.VITE_PRICING_API_URL as string | undefined;

export const pricing: PricingService = apiUrl
  ? new HttpPricingService(apiUrl)
  : new MockPricingService();