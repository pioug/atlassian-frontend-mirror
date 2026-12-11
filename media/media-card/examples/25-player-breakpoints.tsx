import React, { useState } from 'react';

import Heading from '@atlaskit/heading/heading';
import type { FileIdentifier } from '@atlaskit/media-client/identifier';
import type { Identifier } from '@atlaskit/media-client/identifier';
import type { MediaClientConfig } from '@atlaskit/media-core/auth';
import { generateItemWithBinaries } from '@atlaskit/media-test-data/items-with-binaries';
import { fg } from '@atlaskit/platform-feature-flags/fg';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { Box } from '@atlaskit/primitives/box';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { Flex } from '@atlaskit/primitives/components/flex';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { xcss } from '@atlaskit/primitives/xcss/xcss';

import { MainWrapper } from '../example-helpers';
import { ToggleBox } from '../example-helpers/svg-helpers/toggle';
import Card from '../src/card/cardLoader';
import { useCreateMockedMediaClientProviderWithBinaries } from '../src/utils/__tests__/utils/mockedMediaClientProvider/_MockedMediaClientProviderWithBinaries';
import { useCreateMockedMediaProviderWithBinaries } from '../src/utils/__tests__/utils/mockedMediaClientProvider/_MockedMediaProviderWithBinaries';

const flexStyles = xcss({ marginBottom: 'space.300' });
const dummyMediaClientConfig = {} as MediaClientConfig;

export const getVideoBreakpoints = ():
	| {
			small: number;
			medium: number;
			large: number;
	  }
	| {
			small: number;
			medium: number;
			large?: undefined;
	  } =>
	fg('platform_media_video_captions')
		? {
				small: 260,
				medium: 430,
				large: 570,
			}
		: {
				small: 160,
				medium: 400,
			};

const calculateHeight = (width: number) => Math.round((width * 308) / 400);

const getSizeName = (
	videoBreakpoints: { small: number; medium: number; large?: number },
	width: number,
) =>
	width > (videoBreakpoints.large ?? Infinity)
		? 'X Large'
		: width > videoBreakpoints.medium
			? 'Large'
			: width > videoBreakpoints.small
				? 'Medium'
				: 'Small';

const generateBlock = () => {
	const videoBreakpoints = getVideoBreakpoints();
	return Object.values(videoBreakpoints).map((breakpointWidth) => {
		const sizeName = getSizeName(videoBreakpoints, breakpointWidth);
		const nextBreakpointWidth = breakpointWidth + 1;
		const nextSizeName = getSizeName(videoBreakpoints, nextBreakpointWidth);
		return [
			{
				title: `${sizeName} (top)`,
				width: breakpointWidth,
				height: calculateHeight(breakpointWidth),
			},
			{
				title: `${nextSizeName} (bottom)`,
				width: nextBreakpointWidth,
				height: calculateHeight(nextBreakpointWidth),
			},
		];
	});
};

const block = generateBlock();

const RenderInlinePlayer = ({
	identifier,
	name,
	dimensions,
}: {
	identifier: Identifier;
	name: string;
	dimensions: { width: number; height: number };
}) => {
	return (
		<Box>
			<Heading size="medium">{name}</Heading>
			<Card
				mediaClientConfig={dummyMediaClientConfig}
				dimensions={dimensions}
				identifier={identifier}
				isLazy={false}
				useInlinePlayer
				disableOverlay
			/>
		</Box>
	);
};

const Example = ({ identifiers }: { identifiers: FileIdentifier[] }) => {
	const [identifier] = identifiers;

	return (
		identifier && (
			<Flex gap="space.300" alignItems="center" justifyContent="center" direction="column">
				{block.map((items) => (
					<Flex gap="space.300" alignItems="end" justifyContent="center" xcss={flexStyles}>
						{items.map(({ title, width, height }) => (
							<RenderInlinePlayer
								key={title}
								identifier={identifier}
								name={title}
								dimensions={{ width, height }}
							/>
						))}
					</Flex>
				))}
			</Flex>
		)
	);
};

const videoItemWithCaptions = generateItemWithBinaries.workingVideo.videoCaptions();
const videoItemWithoutCaptions = generateItemWithBinaries.workingVideo.videoFire();

const MockedProvider = ({
	canUpdateVideoCaptions,
	videoHasCaptions,
	isVideoUploading,
}: {
	canUpdateVideoCaptions: boolean;
	videoHasCaptions: boolean;
	isVideoUploading: boolean;
}) => {
	const initialItem = videoHasCaptions ? videoItemWithCaptions : videoItemWithoutCaptions;
	const { MockedMediaProvider, identifiers, uploadItem, items } =
		useCreateMockedMediaProviderWithBinaries({
			initialItems: initialItem,
			mediaSettings: { canUpdateVideoCaptions },
		});

	if (identifiers.length === 0) {
		return <div>Preparing Media State</div>;
	}

	if (isVideoUploading) {
		// @ts-expect-error - TS2345 - Argument of type 'ItemWithBinaries | undefined' is not assignable to parameter of type 'ItemWithBinaries'.
		uploadItem(items[0], 0.5);
	}

	return (
		<MockedMediaProvider>
			<Example identifiers={identifiers} />
		</MockedMediaProvider>
	);
};

const MockedClientProvider = () => {
	const { MockedMediaClientProvider, identifiers } = useCreateMockedMediaClientProviderWithBinaries(
		{
			initialItems: videoItemWithoutCaptions,
		},
	);

	if (identifiers.length === 0) {
		return <div>Preparing Media State</div>;
	}

	return (
		<MockedMediaClientProvider>
			<Example identifiers={identifiers} />
		</MockedMediaClientProvider>
	);
};

export default function (): React.JSX.Element {
	const [reloadKey, setReloadkey] = useState(0);
	const [canUpdateVideoCaptions, setCanUpdateVideoCaptions] = useState(true);
	const [videoHasCaptions, setVideoHasCaptions] = useState(true);
	const [isVideoUploading, setIsVideoUploading] = useState(false);
	return (
		<MainWrapper disableFeatureFlagWrapper developmentOnly>
			{fg('platform_media_video_captions') ? (
				<>
					<ToggleBox
						label="Is video uploading"
						isChecked={isVideoUploading}
						onChange={(v) => {
							setReloadkey(reloadKey + 1);
							setIsVideoUploading(v);
						}}
					/>
					<ToggleBox
						label="Video has captions"
						isChecked={videoHasCaptions}
						onChange={(v) => {
							setReloadkey(reloadKey + 1);
							setVideoHasCaptions(v);
						}}
					/>
					{
						<ToggleBox
							label="Can update video captions"
							isChecked={canUpdateVideoCaptions}
							onChange={setCanUpdateVideoCaptions}
						/>
					}
					<MockedProvider
						key={`${reloadKey}`}
						canUpdateVideoCaptions={canUpdateVideoCaptions}
						videoHasCaptions={videoHasCaptions}
						isVideoUploading={isVideoUploading}
					/>
				</>
			) : (
				<MockedClientProvider />
			)}
		</MainWrapper>
	);
}
