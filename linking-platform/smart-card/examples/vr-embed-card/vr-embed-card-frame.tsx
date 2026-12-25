import React from 'react';

import {
	ExpandedFrame,
	type ExpandedFrameProps,
} from '../../src/view/EmbedCard/components/ExpandedFrame';
import VRTestWrapper from '../utils/vr-test-wrapper';

const VREmbedFrame = (props: Partial<ExpandedFrameProps>): React.JSX.Element => (
	<VRTestWrapper framePadding>
		<ExpandedFrame text="frame text" testId="vr-embed-card-frame" {...props}>
			<div></div>
		</ExpandedFrame>
	</VRTestWrapper>
);

export default VREmbedFrame;
