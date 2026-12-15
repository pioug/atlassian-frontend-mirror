import { type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { type TSvgTriggerHost } from './svg-trigger-host';

export function SvgTriggerPortal({
	host,
	children,
}: {
	host: TSvgTriggerHost;
	children: ReactNode;
}): ReactNode {
	if (host.type === 'outside-svg') {
		return createPortal(children, host.container);
	}
	return children;
}
