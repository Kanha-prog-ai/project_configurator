
export const config = {
  pricingMode: 'mock' as 'mock' | 'http',
  shopifyMode: 'mock' as 'mock' | 'iframe' | 'storefront',
};

export function stripAssets<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(stripAssets) as T;
  }

  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {};

    for (const [key, item] of Object.entries(value)) {
      if (
        typeof item === 'string' &&
        item.startsWith('data:')
      ) {
        result[key] = '';
      } else {
        result[key] = stripAssets(item);
      }
    }

    return result as T;
  }

  return value;
}
