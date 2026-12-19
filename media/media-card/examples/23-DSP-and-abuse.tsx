import React, { useState } from 'react';

import Heading from '@atlaskit/heading/heading';
import type { MediaClientConfig } from '@atlaskit/media-core/auth';
import { generateItemWithBinaries } from '@atlaskit/media-test-data/items-with-binaries';
import {
	InsetViewerToggle,
	useInsetViewerExtensions,
} from '@atlaskit/media-test-helpers/insetViewerToggle';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Flex } from '@atlaskit/primitives/compiled/flex';

import { MainWrapper } from '../example-helpers';
import { ToggleBox } from '../example-helpers/svg-helpers/toggle';
import Card from '../src/card/cardLoader';
import { useCreateMockedMediaClientProviderWithBinaries } from '../src/utils/__tests__/utils/mockedMediaClientProvider/_MockedMediaClientProviderWithBinaries';

const dummyMediaClientConfig = {} as MediaClientConfig;

const initialItems = [
	generateItemWithBinaries.abuse.image(),
	generateItemWithBinaries.abuse.svg(),
	generateItemWithBinaries.abuse.pdfNoPreview(),
	generateItemWithBinaries.workingPdfWithRemotePreview.pdfAnatomy(),
];

export default (): React.JSX.Element => {
	const insetViewerExtensions = useInsetViewerExtensions();
	const [reloadKey, setReloadkey] = useState(0);
	const [enforceDataSecurityPolicy, setEnforceDataSecurityPolicy] = useState(false);

	const { identifiers, items, MockedMediaClientProvider } =
		useCreateMockedMediaClientProviderWithBinaries({
			initialItems,
			mediaClientConfig: { enforceDataSecurityPolicy },
		});

	return (
		<MainWrapper developmentOnly controls={<InsetViewerToggle />}>
			<ToggleBox
				label={'Enforce Data Security Policy'}
				isChecked={enforceDataSecurityPolicy}
				onChange={(v) => {
					setReloadkey(reloadKey + 1);
					setEnforceDataSecurityPolicy(v);
				}}
			/>
			<MockedMediaClientProvider key={`${reloadKey}`}>
				<Flex gap="space.100">
					{identifiers.map((identifier, i) => {
						const abuseClassification =
							// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
							items[i].fileItem.details.abuseClassification?.classification;

						return (
							<Box key={`media-card-${i}`}>
								<Heading size="medium">
									{!!abuseClassification ? abuseClassification : 'No Abuse'}
								</Heading>
								<Card
									mediaViewerExtensions={insetViewerExtensions}
									mediaClientConfig={dummyMediaClientConfig}
									identifier={identifier}
									isLazy={false}
									shouldOpenMediaViewer
									mediaViewerItems={identifiers}
									useInlinePlayer
									disableOverlay={false}
									shouldEnableDownloadButton
								/>
							</Box>
						);
					})}
				</Flex>
			</MockedMediaClientProvider>
		</MainWrapper>
	);
};
