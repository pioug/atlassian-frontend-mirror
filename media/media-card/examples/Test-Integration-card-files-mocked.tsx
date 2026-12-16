import React from 'react';

import type { FileIdentifier } from '@atlaskit/media-client/identifier';
import type { MediaClientConfig } from '@atlaskit/media-core/auth';
import { defaultCollectionName } from '@atlaskit/media-test-helpers/collectionNames';
import {
	generateFilesFromTestData,
	MediaMock,
	type MockFileInputParams,
} from '@atlaskit/media-test-helpers/media-mock';
import { defaultBaseUrl } from '@atlaskit/media-test-helpers/mediaClientProvider';
import { StoryList } from '@atlaskit/media-test-helpers/story-list';
import { wideImage } from '@atlaskit/media-test-helpers/wideImageURI';
import { token } from '@atlaskit/tokens';

import { MainWrapper } from '../example-helpers';
import { DelayedRender } from '../example-helpers/DelayedRender';
import Card from '../src/card/cardLoader';

const identifiers = [1, 2, 3, 4].map((id: number): FileIdentifier => ({
	id: `1f35526d-0299-4e1c-be10-36af3c209ab${id}`,
	collectionName: defaultCollectionName,
	mediaItemType: 'file',
}));
const freshNewFile: FileIdentifier = {
	id: `1f35526d-0299-4e1c-be10-36af3c209781`,
	collectionName: defaultCollectionName,
	mediaItemType: 'file',
};
const files = generateFilesFromTestData(
	[...identifiers.slice(0, 3), freshNewFile].map(({ id }: FileIdentifier): MockFileInputParams => ({
		id: id as string,
		name: `media-test-file-${id}.png`,
		dataUri: wideImage,
	})),
);
const loadingFiles = generateFilesFromTestData([
	{
		// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
		id: identifiers[3].id as string,
		// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
		name: `media-test-file-${identifiers[3].id}.png`,
		dataUri: wideImage,
		processingStatus: 'pending',
	},
]);

const mediaMock = new MediaMock({
	[defaultCollectionName]: files.concat(...loadingFiles),
});
mediaMock.enable();

const mediaClientConfig: MediaClientConfig = {
	authProvider: () =>
		Promise.resolve({
			// A non-empty clientId is required: `resolveAuth` rejects an empty one with `emptyClientId`.
			clientId: 'mock-client-id',
			token: '',
			baseUrl: defaultBaseUrl,
		}),
};

// standard
const standardCards = [
	{
		title: 'Image',
		content: (
			<div data-testid="media-card-standard">
				<Card
					// @ts-expect-error - TS2322 - Type 'FileIdentifier | undefined' is not assignable to type 'Identifier'.
					identifier={identifiers[0]}
					mediaClientConfig={mediaClientConfig}
					appearance="image"
				/>
			</div>
		),
	},
];
const cardWithContextId = [
	{
		title: 'Image with parameter',
		content: (
			<div data-testid="media-card-with-context-id">
				<Card
					// @ts-expect-error - TS2322 - Type 'FileIdentifier | undefined' is not assignable to type 'Identifier'.
					identifier={identifiers[1]}
					mediaClientConfig={mediaClientConfig}
					appearance="image"
					contextId="some-id"
				/>
			</div>
		),
	},
];
const standardCardWithMediaViewer = [
	{
		title: 'Image with media viewer integration',
		content: (
			<div data-testid="media-card-standard-with-media-viewer">
				<Card
					// @ts-expect-error - TS2322 - Type 'FileIdentifier | undefined' is not assignable to type 'Identifier'.
					identifier={identifiers[2]}
					mediaClientConfig={mediaClientConfig}
					appearance="image"
					shouldOpenMediaViewer
					// @ts-expect-error - TS2322 - Type 'FileIdentifier | undefined' is not assignable to type 'Identifier'.
					mediaViewerItems={[identifiers[2]]}
				/>
			</div>
		),
	},
];
const loadingCard = [
	{
		title: 'Image with media viewer integration',
		content: (
			<div data-testid="media-card-loading-card">
				<Card
					// @ts-expect-error - TS2322 - Type 'FileIdentifier | undefined' is not assignable to type 'Identifier'.
					identifier={identifiers[3]}
					mediaClientConfig={mediaClientConfig}
					appearance="image"
				/>
			</div>
		),
	},
];

const hiddenCardWithCacheAvailable = [
	{
		title: 'The is hidden from the viewport but local cache is available',
		content: (
			<div
				data-testid="media-card-hidden-card-with-cache"
				style={{
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					position: 'absolute',
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					right: token('space.negative.400'),
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					marginRight: token('space.negative.400'),
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					width: token('space.600'),
				}}
			>
				<DelayedRender
					timeout={2000}
					component={Card}
					componentProps={{
						identifier: identifiers[0],
						mediaClientConfig,
						appearance: 'image',
					}}
				/>
			</div>
		),
	},
];

const hiddenCardWithoutCacheAvailable = [
	{
		title: 'The is hidden from the viewport and NO local cache is available',
		content: (
			<div
				data-testid="media-card-hidden-card-without-cache"
				style={{
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					position: 'absolute',
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					right: token('space.negative.400'),
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					marginRight: token('space.negative.400'),
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					width: token('space.600'),
				}}
			>
				<Card identifier={freshNewFile} mediaClientConfig={mediaClientConfig} appearance="image" />
			</div>
		),
	},
];

export default (): React.JSX.Element => (
	<MainWrapper developmentOnly>
		<div>
			<h1
				style={{
					margin: `${token('space.150')} ${token('space.250')}`,
				}}
			>
				File cards
			</h1>
			<div
				style={{
					margin: `${token('space.250')} ${token('space.500')}`,
				}}
			>
				<h3>Standard</h3>
				<StoryList>{standardCards}</StoryList>
				<StoryList>{cardWithContextId}</StoryList>
				<StoryList>{standardCardWithMediaViewer}</StoryList>
				<StoryList>{loadingCard}</StoryList>
				<StoryList>{hiddenCardWithoutCacheAvailable}</StoryList>
				<StoryList>{hiddenCardWithCacheAvailable}</StoryList>
			</div>
		</div>
	</MainWrapper>
);
