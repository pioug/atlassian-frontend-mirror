import React, { useContext } from 'react';

import { fg } from '@atlaskit/platform-feature-flags/fg';

import UFOLoadHold from '../load-hold';
import hasFallbackContent from '../suspense/has-fallback-content';
import { LazySuspense } from './loosely-lazy/lazy-suspense';
import type { LazySuspenseProps } from './loosely-lazy/types';
import { WaitContext } from './loosely-lazy/wait-context';

/**
 * @private
 * @deprecated Use `atlaskit/react-ufo/suspense` instead.
 *
 * Provides a placeholder for lazily loaded content (via react-loosely-lazy), improving perceived performance.
 */
export default function Placeholder({
	name,
	children,
	fallback = null,
}: {
	name: string;
	children?: LazySuspenseProps['children'];
	fallback?: LazySuspenseProps['fallback'];
}): React.JSX.Element {
	const waitContext = useContext(WaitContext);
	const shouldHold = !waitContext || !!waitContext.currentValue();

	return (
		<LazySuspense
			fallback={
				<>
					{fallback}
					<UFOLoadHold
						name={name}
						hold={shouldHold}
						{...(fg('platform_ufo_loading_state_tst') && {
							isVisualHold: hasFallbackContent(fallback),
						})}
					/>
				</>
			}
			name={name}
		>
			{children}
		</LazySuspense>
	);
}
