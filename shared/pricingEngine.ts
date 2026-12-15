import type { Configuration, PriceLine, PriceQuote, ProductDefinition } from '../core/types';

// A pure function: same input always gives the same output, and it touches no UI.
// The mock service and the serverless endpoint both use it.
// A real CRM / pricing system replaces this file, not the UI.
export function computeQuote(product: ProductDefinition, config: Configuration): PriceQuote {
  // Start with the base price of the product
  const lines: PriceLine[] = [{ label: product.title, amount: product.basePrice }];
  const { textLayerFee, imageLayerFee, freeLayersPerSection } = product.pricingRules;

  for (const def of product.sections) {
    const section = config.sections[def.id];
    if (!section) continue;

    // 1. Extra cost of the chosen material / variant
    const variant = def.variants.find((v) => v.id === section.variantId);
    if (variant && variant.priceDelta > 0) {
      lines.push({ label: `${def.label}: ${variant.label}`, amount: variant.priceDelta });
    }

    // 2. Extra cost of customization (text and images), minus any free layers
    let free = freeLayersPerSection;
    let texts = 0;
    let images = 0;
    for (const layer of section.layers) {
      if (free > 0) {
        free--;
        continue;
      }
      if (layer.type === 'text') texts++;
      else images++;
    }

    if (texts > 0) {
      lines.push({ label: `${def.label}: ${texts} text layer(s)`, amount: texts * textLayerFee });
    }
    if (images > 0) {
      lines.push({ label: `${def.label}: ${images} image(s)`, amount: images * imageLayerFee });
    }
  }

  // Add everything up and round to 2 decimals
  const total = Math.round(lines.reduce((sum, l) => sum + l.amount, 0) * 100) / 100;
  return { currency: product.currency, lines, total };
}