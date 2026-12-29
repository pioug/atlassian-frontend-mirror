import React, { useId } from 'react';

import ProfileCardTrigger from '@atlaskit/profilecard/profile-card-trigger';

import { docsProfileClient } from '../mocks/docs-profile-client';

export default function ProfileCardTriggerExample({
	isVisible,
}: {
	isVisible?: boolean;
}): React.JSX.Element {
	const triggerLabelId = useId();

	return (
		<ProfileCardTrigger
			userId="example-account"
			cloudId="example-cloud"
			resourceClient={docsProfileClient}
			trigger="click"
			isVisible={isVisible}
			ariaLabelledBy={triggerLabelId}
		>
			<span id={triggerLabelId}>View Alex Example’s profile</span>
		</ProfileCardTrigger>
	);
}
