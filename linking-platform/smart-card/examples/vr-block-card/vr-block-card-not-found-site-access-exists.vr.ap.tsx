import React from 'react';

import { NotFoundWithSiteAccessExistsClient } from '@atlaskit/link-test-helpers/smart-card/mocks/clients';

import VRCardView from '../utils/vr-card-view';

export const BlockCardNotFoundSiteAccessExists = (): React.JSX.Element => (
	<VRCardView
		appearance="block"
		client={new NotFoundWithSiteAccessExistsClient()}
		viewport="wideBlockCard"
		url="https://site.atlassian.net/browse/key-1"
	/>
);
