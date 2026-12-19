import React, { useEffect, useState, useMemo } from 'react';

import Loadable from 'react-loadable';

import type { FileIdentifier } from '@atlaskit/media-client/identifier';
import type { SSR } from '@atlaskit/media-common/main-types';
import type { MediaClientConfig } from '@atlaskit/media-core/auth';
import { generateItemWithBinaries } from '@atlaskit/media-test-data/items-with-binaries';
import {
	InsetViewerToggle,
	useInsetViewerExtensions,
} from '@atlaskit/media-test-helpers/insetViewerToggle';

import { MainWrapper } from '../example-helpers';
import { SimulateSsr } from '../example-helpers/ssrHelpers';
import MediaCard from '../src/card/cardLoader';
import { createMockedMediaClientProviderWithBinaries } from '../src/utils/__tests__/utils/mockedMediaClientProvider/_MockedMediaClientProviderWithBinaries';

const rowStyle = {
	display: 'flex',
	flexDirection: 'row',
	marginBottom: 20,
} as const;

const dummyMediaClientConfig = {} as MediaClientConfig;

let MockedMediaClientProvider: any;
let identifiers: FileIdentifier[] = [];

const prepareMediaState = async () => {
	const items = await Promise.all([
		generateItemWithBinaries.workingVideo.videoFire(),
		generateItemWithBinaries.workingImgWithRemotePreview.jpgCat(),
		generateItemWithBinaries.workingPdfWithRemotePreview.pdfAnatomy(),
	]);

	const initialItemsWithBinaries = items.map(([itemWithBinaries]) => itemWithBinaries);
	identifiers = items.map(([, identifier]) => identifier);

	const { MockedMediaClientProvider: localMockedMediaClientProvider } =
		createMockedMediaClientProviderWithBinaries({ initialItemsWithBinaries });

	MockedMediaClientProvider = localMockedMediaClientProvider;
};

const Page = ({
	ssr,
	title,
	mediaGroup,
	identifier,
}: {
	ssr: SSR;
	title: string;
	mediaGroup?: boolean;
	identifier: FileIdentifier;
}) => {
	const insetViewerExtensions = useInsetViewerExtensions();
	return (
		<MockedMediaClientProvider>
			<h3>{title}</h3>
			<MediaCard
				mediaViewerExtensions={insetViewerExtensions}
				mediaClientConfig={dummyMediaClientConfig}
				identifier={identifier}
				dimensions={{ width: 300, height: 200 }}
				ssr={ssr}
				useInlinePlayer={true}
				shouldOpenMediaViewer={true}
				resizeMode={!mediaGroup ? 'stretchy-fit' : undefined}
				disableOverlay={!mediaGroup ? true : false}
			/>
		</MockedMediaClientProvider>
	);
};

const SimulateSsrPage = ({
	title,
	identifier,
	mediaGroup,
}: {
	title: string;
	identifier: FileIdentifier;
	mediaGroup?: boolean;
}) => {
	const serverPage = useMemo(
		() => <Page ssr="server" title={'SSR Only'} identifier={identifier} mediaGroup={mediaGroup} />,
		[identifier, mediaGroup],
	);
	const hydratePage = useMemo(
		() => <Page ssr="client" title={'Hydrated'} identifier={identifier} mediaGroup={mediaGroup} />,
		[identifier, mediaGroup],
	);

	return (
		<>
			<h2>{title}</h2>
			{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
			<div style={rowStyle}>
				{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
				<SimulateSsr serverPage={serverPage} style={{ marginRight: 20 }} />
				<SimulateSsr
					serverPage={serverPage}
					hydratePage={hydratePage}
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					style={{ marginRight: 20 }}
				/>
			</div>
		</>
	);
};

export default (): React.JSX.Element => {
	const [areModulesReady, setAreModulesReady] = useState(false);
	const [isMediaStateReady, setIsMediaStateReady] = useState(false);
	useEffect(() => {
		prepareMediaState().then(() => setIsMediaStateReady(true));
		Loadable.preloadAll().then(() => setAreModulesReady(true));
	}, []);

	if (!areModulesReady || !isMediaStateReady) {
		return <MainWrapper developmentOnly>LOADING MODULES</MainWrapper>;
	}

	const [videoFileId, imageFileId, pdfFileId] = identifiers;

	return (
		<MainWrapper developmentOnly controls={<InsetViewerToggle />}>
			{/* @ts-expect-error - TS2322 - Type 'FileIdentifier | undefined' is not assignable to type 'FileIdentifier'. */}
			<SimulateSsrPage title="Image" identifier={imageFileId} />
			{/* @ts-expect-error - TS2322 - Type 'FileIdentifier | undefined' is not assignable to type 'FileIdentifier'. */}
			<SimulateSsrPage title="Video" identifier={videoFileId} />
			{/* @ts-expect-error - TS2322 - Type 'FileIdentifier | undefined' is not assignable to type 'FileIdentifier'. */}
			<SimulateSsrPage title="Doc" identifier={pdfFileId} mediaGroup />
		</MainWrapper>
	);
};
