import React from 'react';

import type { NodeContent } from '../types';

export default function LayoutSection(
	props: React.PropsWithChildren<{
		getContent?: () => NodeContent | undefined;
		localId?: string;
	}>,
): React.JSX.Element {
	const columnCount = props.getContent?.()?.length;

	return (
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
		<div className="layout-section-container" data-local-id={props.localId}>
			<div data-layout-section data-layout-columns={columnCount}>
				{props.children}
			</div>
		</div>
	);
}
