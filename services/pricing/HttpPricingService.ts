import type { Configuration, PriceQuote } from '../../core/types';
import type { PricingService } from './PricingService';

// The "real API" version of the pricing service.
// It sends the configuration to a server and returns the price the server calculates.
// Same contract as MockPricingService, so the UI doesn't change when you swap them.
export class HttpPricingService implements PricingService {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async quote(productId: string, config: Configuration): Promise<PriceQuote> {
    const res = await fetch(`${this.baseUrl}/price`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, config }),
    });

    if (!res.ok) throw new Error(`Pricing API failed (${res.status})`);
    return res.json();
  }
}