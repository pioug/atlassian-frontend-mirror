import React from 'react';

import VRTestWrapper, { type VRTestWrapperProps } from '../utils/vr-test-wrapper';
import CardView, { type CardViewLayoutProps } from './card-view';
// Statically import the component to ensure it's loaded before the test runs
import '../../src/view/CardWithUrl/component-lazy';

export type VRCardViewProps = CardViewLayoutProps & VRTestWrapperProps;

const VRCardView = ({
	dependencyOverrides,
	framePadding,
	viewport,
	...props
}: VRCardViewProps): React.JSX.Element => (
	<VRTestWrapper
		dependencyOverrides={dependencyOverrides}
		framePadding={framePadding}
		viewport={viewport}
	>
		<CardView {...props} />
	</VRTestWrapper>
);

export default VRCardView;
