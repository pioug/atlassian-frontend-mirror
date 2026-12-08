import React from 'react';

import { Inline } from '@atlaskit/primitives/compiled/inline';

import { Counter } from '../../components/Counter';
import { UfoErrorBoundary } from '../../components/UfoErrorBoundary';

export const UfoErrorBoundaryStates = (): React.JSX.Element => (
	<Inline space="space.100">
		<Counter value={24} />
		<UfoErrorBoundary experiences={[]}>
			<Counter value={38} />
		</UfoErrorBoundary>
	</Inline>
);
