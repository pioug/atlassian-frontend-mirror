import React from 'react';

import { fg } from '@atlaskit/platform-feature-flags/fg';

import UFOLoadHold from '../load-hold';
import hasFallbackContent from './has-fallback-content';

const Suspense = ({
	children,
	fallback,
	interactionName,
}: {
	children: React.ReactNode;
	fallback: React.ReactNode;
	interactionName: string;
}): React.JSX.Element => {
	return (
		<React.Suspense
			fallback={
				<UFOLoadHold
					name={interactionName}
					{...(fg('platform_ufo_loading_state_tst') && {
						isVisualHold: hasFallbackContent(fallback),
					})}
				>
					{fallback}
				</UFOLoadHold>
			}
		>
			{children}
		</React.Suspense>
	);
};

export default Suspense;
