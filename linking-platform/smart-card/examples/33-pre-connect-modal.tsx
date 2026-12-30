import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import Button from '@atlaskit/button/default/button';
import Heading from '@atlaskit/heading/heading';
import type { JsonLd } from '@atlaskit/json-ld-types/jsonld';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import type { CardProviderRenderers } from '@atlaskit/link-provider/types';
import { MockCardClient, mocks } from '@atlaskit/link-test-helpers/smart-card/mocks/clients';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import { Card } from '@atlaskit/smart-card/card/lazy';

import useVrExperimentGateConfig from './utils/use-vr-experiment-gate-config';
const providerPageParam = 'smartLinkAuthDemo';
const linkUrl = 'https://example.com/private-drive-file';
const providerName = 'Google Drive';

class DemoCardClient extends MockCardClient {
	constructor(private readonly authUrl: string) {
		super();
	}

	async fetchData(url: string): Promise<JsonLd.Response> {
		const response = mocks.unauthorized(url);
		return {
			...response,
			data: {
				...response.data,
				generator: { ...response.data.generator, name: providerName },
			},
			meta: {
				...response.meta,
				is1PLink: false,
				auth: [{ key: 'simulated-drive', displayName: providerName, url: this.authUrl }],
			},
		} as JsonLd.Response;
	}
}

const renderers: CardProviderRenderers = {
	preConnectModal: ({ renderDialog }) => renderDialog(),
};

function ConnectExample({ authUrl }: { authUrl: string }): React.JSX.Element | null {
	const [client] = useState(() => new DemoCardClient(authUrl));

	const ready = useVrExperimentGateConfig({
		gates: [{ key: 'platform_sl_3p_pre_connect_modal_fg', value: true }],
		experiments: [{ key: 'platform_sl_3p_pre_connect_modal', value: { isEnabled: true } }],
	});
	if (!ready) {
		return null;
	}

	return (
		<SmartCardProvider client={client} renderers={renderers}>
			<Stack space="space.200" alignInline="start">
				<Heading size="large" as="h1">
					Smart Link pre-connect modal
				</Heading>
				<Text as="p">
					Choose Connect to open the dialog. Continue to Google opens a local simulation. The Smart
					Link stays ready for another attempt.
				</Text>
				<Card appearance="inline" url={linkUrl} />
			</Stack>
		</SmartCardProvider>
	);
}

function SimulatedProvider(): React.JSX.Element {
	const finish = () => {
		window.opener?.postMessage({ type: 'outbound-auth:success' }, window.location.origin);
	};

	return (
		<Stack space="space.200" alignInline="start">
			<Heading size="large" as="h1">
				Simulated Google Drive sign-in
			</Heading>
			<Text as="p">Finish the simulation to return to the Smart Link.</Text>
			<Button appearance="primary" onClick={finish}>
				Finish simulated connection
			</Button>
			<Button appearance="subtle" onClick={() => window.close()}>
				Close without connecting
			</Button>
		</Stack>
	);
}

export default function PreConnectModalExample(): React.JSX.Element | null {
	if (typeof window === 'undefined') {
		return null;
	}

	const authUrl = new URL(window.location.href);
	const isProviderPage = authUrl.searchParams.get(providerPageParam) === '1';
	authUrl.searchParams.set(providerPageParam, '1');
	authUrl.hash = '';

	return (
		<IntlProvider locale="en">
			<Box padding="space.300">
				{process.env.NODE_ENV === 'production' ? (
					<Text as="p">Open this example in the local development server.</Text>
				) : isProviderPage ? (
					<SimulatedProvider />
				) : (
					<ConnectExample authUrl={authUrl.href} />
				)}
			</Box>
		</IntlProvider>
	);
}
