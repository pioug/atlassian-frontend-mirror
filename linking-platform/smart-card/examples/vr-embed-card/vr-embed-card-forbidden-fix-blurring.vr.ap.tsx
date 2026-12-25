import React from 'react';

import { ForbiddenClient } from '@atlaskit/link-test-helpers/smart-card/mocks/clients';

import VRCardView from '../utils/vr-card-view';

// Force a container smaller than the content to check that the embed clips it.
// Content inside embed card should not extend out of it,
// (it also gates the fix to the overflow styles)
export default (): React.JSX.Element => (
	<VRCardView
		appearance="embed"
		client={new ForbiddenClient()}
		inheritDimensions={true}
		viewport="clippedEmbed"
	/>
);
