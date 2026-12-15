import { useEffect, useState } from 'react';
import { stripAssets } from '../core/config';
import { useConfigurator } from '../core/store';
import { pricing } from '../services/pricing';

// A React "hook" that keeps the price up to date.
// 300ms after the customer stops changing the design, it asks the pricing service for a new quote.
// Call it once in App.tsx. It returns whether a request is running and any error message.
export function useQuote() {
  const config = useConfigurator((s) => s.config);
  const productId = useConfigurator((s) => s.product.id);
  const setQuote = useConfigurator((s) => s.setQuote);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    // Wait 300ms. If the config changes again before that, this timer is cancelled (debounce).
    const timer = setTimeout(async () => {
      try {
        // Images are removed first, so the request stays small
        const quote = await pricing.quote(productId, stripAssets(config));
        if (cancelled) return; // ignore answers for an outdated design
        setQuote(quote);
        setError(null);
      } catch {
        if (!cancelled) setError('Could not load the price');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    // Runs when the config changes again (or the app closes): cancel the old request
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [config, productId, setQuote]);

  return { loading, error };
}