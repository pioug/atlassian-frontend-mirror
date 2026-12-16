import type { Provider } from 'react';

import BreadcrumbsSizeContext, { type BreadcrumbsSize } from './breadcrumbs-size-context';

export const BreadcrumbsSizeProvider: Provider<BreadcrumbsSize> = BreadcrumbsSizeContext.Provider;
