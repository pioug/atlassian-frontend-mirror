import React from 'react';

import { Inline } from '@atlaskit/primitives/compiled/inline';

import { Counter as CompiledCounter } from '../../components/Counter';

export const CounterCompiled = (): React.JSX.Element => <CompiledCounter value={16} />;

export const CounterUseHighlightCompiled = (): React.JSX.Element => (
	<CompiledCounter value={16} highlight />
);

export const CounterUseDarkerFontCompiled = (): React.JSX.Element => (
	<CompiledCounter value={16} useDarkerFont />
);

export const CounterUseUpdatedStylesCompiled = (): React.JSX.Element => (
	<CompiledCounter value={16} useUpdatedStyles />
);

export const CounterLimits = (): React.JSX.Element => (
	<Inline space="space.100">
		<CompiledCounter value={0} />
		<CompiledCounter value={999} />
		<CompiledCounter value={1000} />
		<CompiledCounter value={100} limit={100} overLimitLabel="99+" />
	</Inline>
);
