import { type Provider } from 'react';

import { HasTextAncestorContext } from './has-text-ancestor-context';

/**
 * @internal
 */
export const HasTextAncestorProvider: Provider<boolean> = HasTextAncestorContext.Provider;
