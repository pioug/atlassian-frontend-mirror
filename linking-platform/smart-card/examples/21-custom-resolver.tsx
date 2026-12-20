import React from 'react';

import Client from '@atlaskit/link-provider/client';
import { SmartCardProvider as Provider } from '@atlaskit/link-provider/smart-card-provider';
import { AsanaTask } from '@atlaskit/link-test-helpers/smart-card/mocks/asana';
import { Stack } from '@atlaskit/primitives/compiled/stack';

import '../examples-helpers';
import urlsJSON from '../examples-helpers/example-urls.json';
import { Card } from '../src';
import ExampleContainer from './utils/example-container';

class CustomClient extends Client {
	fetchData(_url: string) {
		return Promise.resolve(AsanaTask);
	}
}

const clientWithResolver = new CustomClient('staging');

function urlWithCard(url: string) {
	return (
		<>
			<p>
				This URL: {/* eslint-disable-next-line @atlaskit/design-system/no-html-anchor */}
				<a href={url}>{url}</a>
				maps to this card:
			</p>
			<Card url={url} appearance="block" />
		</>
	);
}

export default (): React.JSX.Element => (
	<ExampleContainer title="Custom Resolver">
		<Stack space="space.200">
			<Provider client={new Client('staging')}>
				<h2>
					These card <em>DO NOT</em> use an custom resolver.
				</h2>
				{/* @ts-expect-error - TS2532 - Object is possibly undefined. */}
				{urlWithCard(urlsJSON[0].url)}
				{/* @ts-expect-error - TS2532 - Object is possibly undefined. */}
				{urlWithCard(urlsJSON[1].url)}
			</Provider>
			<Provider client={clientWithResolver}>
				<h2>
					These cards <em>DO</em> use an additional resolver.
				</h2>
				<p>
					Notice how the same URLs resolve to different things, since we've intercepted the requests
					using a custom resolver.
				</p>
				{/* @ts-expect-error - TS2532 - Object is possibly undefined. */}
				{urlWithCard(urlsJSON[0].url)}
				{/* @ts-expect-error - TS2532 - Object is possibly undefined. */}
				{urlWithCard(urlsJSON[1].url)}
			</Provider>
		</Stack>
	</ExampleContainer>
);
