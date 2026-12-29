import React from 'react';

import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import type { CardProviderRenderers } from '@atlaskit/link-provider/types';

type Props = Pick<React.ComponentProps<typeof SmartCardProvider>, 'client' | 'children'>;

// Eligible products already get the standalone dialog when no presenter is registered.
const renderers: CardProviderRenderers = {
	preConnectModal: ({ renderDialog }) => renderDialog(),
};

export default function SmartLinksWithPreConnectDialog({
	client,
	children,
}: Props): React.JSX.Element {
	return (
		<SmartCardProvider client={client} renderers={renderers}>
			{children}
		</SmartCardProvider>
	);
}
