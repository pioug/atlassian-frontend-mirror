import React from 'react';

import { render } from '@testing-library/react';

import { MockedMediaClientProvider } from '@atlaskit/media-client-react/mocked-media-client-provider';
import { createMockedMediaApi } from '@atlaskit/media-client/test-helpers/mocked-media-api';
import type { MediaClientConfig } from '@atlaskit/media-core/auth';
import { generateSampleFileItem } from '@atlaskit/media-test-data/sample-file-items';

import { MediaViewerWithErrorBoundary } from './media-viewer-error-boundary';
import * as mediaViewerWithMediaClientModule from './media-viewer-with-media-client';

describe('MediaViewerWithErrorBoundary', () => {
	let MediaViewerWithMediaClientSpy: jest.SpyInstance;

	beforeEach(() => {
		MediaViewerWithMediaClientSpy = jest
			.spyOn(mediaViewerWithMediaClientModule, 'MediaViewerWithMediaClient')
			.mockImplementation(() => {
				throw new Error('unexpected error');
			});
	});

	afterEach(() => {
		MediaViewerWithMediaClientSpy.mockRestore();
	});

	it('should capture and report a11y violations', async () => {
		const [fileItem, identifier] = generateSampleFileItem.workingVideo();
		const { mediaApi } = createMockedMediaApi(fileItem);
		const { container } = render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<MediaViewerWithErrorBoundary
					selectedItem={identifier}
					collectionName=""
					items={[]}
					mediaClientConfig={{} as MediaClientConfig}
				/>
				<div>placeholder</div>
			</MockedMediaClientProvider>,
		);

		await expect(container).toBeAccessible();
	});

	it('should catch unexpected errors', async () => {
		const [fileItem, identifier] = generateSampleFileItem.workingVideo();
		const { mediaApi } = createMockedMediaApi(fileItem);
		const { findByText } = render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<MediaViewerWithErrorBoundary
					selectedItem={identifier}
					collectionName=""
					items={[]}
					mediaClientConfig={{} as MediaClientConfig}
				/>
				<div>placeholder</div>
			</MockedMediaClientProvider>,
		);
		expect(MediaViewerWithMediaClientSpy).toHaveBeenCalled();
		expect(await findByText('placeholder')).toBeInTheDocument();
	});
});
