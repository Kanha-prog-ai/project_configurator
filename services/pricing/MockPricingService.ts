
import { products } from '../../core/products';
import { computeQuote } from '../../shared/pricingEngine';
import type { Configuration } from '../../core/types';
import type { PricingService } from './PricingService';

export class MockPricingService implements PricingService {
  async quote(productId: string, config: Configuration) {
    await new Promise((resolve) => setTimeout(resolve, 250));

    const product = products[productId as keyof typeof products];

    if (!product) {
      throw new Error(`Unknown product: ${productId}`);
    }

    return computeQuote(product, config);
  }
}
