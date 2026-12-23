import React from 'react';

import LinkButton from '@atlaskit/button/link';

export default function LinkButtonExample(): React.JSX.Element {
	return (
		<>
			<LinkButton href="https://www.atlassian.com" target="_blank" appearance="subtle">
				Atlassian website
			</LinkButton>
			<LinkButton href="/about">About this app</LinkButton>
		</>
	);
}
