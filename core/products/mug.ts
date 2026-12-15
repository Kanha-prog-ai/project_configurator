
import type { ProductDef } from '../types';

export const mug: ProductDef = {
  id: 'mug',
  name: 'Ceramic Mug',
  title: 'Ceramic Mug',
  basePrice: 9.99,
  currency: 'USD',
  pricingRules: {
    textLayerFee: 1,
    imageLayerFee: 2,
    freeLayersPerSection: 1,
  },
  fonts: ['Arial', 'Georgia', 'Verdana', 'Courier New'],
  sections: [
    {
      id: 'wrap',
      label: 'Wrap',
      width: 1800,
      height: 800,
      printArea: {
        width: 1800,
        height: 800,
      },
      geometry: {
        kind: 'cylinder',
        args: [0.85, 0.85, 1.1, 64],
        position: [0, 0, 0],
        rotation: [0, 0, 0],
      },
      colors: ['#ffffff', '#000000', '#2563eb', '#dc2626'],
      variants: [
        { id: '11oz', label: '11 oz', priceDelta: 0 },
        { id: '15oz', label: '15 oz', priceDelta: 3 },
      ],
      allowText: true,
      allowImages: true,
    },
  ],
  options: {
    color: ['white', 'black', 'blue'],
    size: ['11oz', '15oz'],
  },
};
