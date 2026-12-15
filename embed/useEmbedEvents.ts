import { useEffect } from 'react';
import { stripAssets } from '../core/config';
import { useConfigurator } from '../core/store';
import { postToParent } from './messages';

export function useEmbedEvents(): void {
  useEffect(() => {
    // Tell the parent we have loaded
    postToParent('READY');

    // Listen for configuration and price changes
    const unsubscribe = useConfigurator.subscribe((state, prev) => {
      if (state.config !== prev.config) {
        postToParent(
          'CONFIG_CHANGED',
          stripAssets(state.config)
        );
      }

      if (state.quote !== prev.quote) {
        postToParent('PRICE_UPDATED', state.quote);
      }
    });

    // Observe content height changes
    const observer = new ResizeObserver(() => {
      postToParent('RESIZE', {
        height: document.documentElement.scrollHeight,
      });
    });

    observer.observe(document.body);

    // Cleanup
    return () => {
      unsubscribe();
      observer.disconnect();
    };
  }, []);
}