import { useContext } from 'react';

import BreadcrumbsSizeContext, { type BreadcrumbsSize } from './breadcrumbs-size-context';

export function useBreadcrumbsSize(): BreadcrumbsSize {
	return useContext(BreadcrumbsSizeContext);
}
