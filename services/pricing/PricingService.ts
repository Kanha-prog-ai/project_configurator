import type { Configuration, PriceQuote } from '../../core/types';

// The contract every pricing source must follow.
// The UI only knows about this interface, never about where the price comes from.
// Mock, serverless function, or a real CRM can all plug in as long as they implement it.
export interface PricingService {
  quote(productId: string, config: Configuration): Promise<PriceQuote>;
}