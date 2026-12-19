import React, { useState } from 'react';

import type { Identifier } from '@atlaskit/media-client/identifier';
import { MediaClient } from '@atlaskit/media-client/media-client';
import { defaultCollectionName } from '@atlaskit/media-test-helpers/collectionNames';
import {
	InsetViewerToggle,
	useInsetViewerExtensions,
} from '@atlaskit/media-test-helpers/insetViewerToggle';
import { createStorybookMediaClientConfig } from '@atlaskit/media-test-helpers/mediaClientProvider';
import MediaViewer from '@atlaskit/media-viewer/media-viewer-loader';

import { imageItem } from '../example-helpers';
import { NativeMediaPreview } from '../example-helpers/NativeMediaPreview';

const mediaClientConfig = createStorybookMediaClientConfig();
const mediaClient = new MediaClient(mediaClientConfig);

const Example = (): React.JSX.Element => {
	const insetViewerExtensions = useInsetViewerExtensions();
	const [selectedIdentifier, setSelectedIdentifier] = useState<Identifier | undefined>();

	return (
		<>
			<InsetViewerToggle />
			<NativeMediaPreview
				identifier={imageItem}
				mediaClient={mediaClient}
				onClick={() => setSelectedIdentifier(imageItem)}
			/>
			{selectedIdentifier && (
				<MediaViewer
					extensions={insetViewerExtensions}
					mediaClientConfig={mediaClientConfig}
					selectedItem={selectedIdentifier}
					items={[selectedIdentifier]}
					collectionName={defaultCollectionName}
					onClose={() => setSelectedIdentifier(undefined)}
				/>
			)}
		</>
	);
};

export default Example;
