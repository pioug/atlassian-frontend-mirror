import React from 'react';

import { render } from '@testing-library/react';

import { type MediaClientConfig } from '@atlaskit/media-client';
import { MockedMediaClientProvider } from '@atlaskit/media-client-react/mocked-media-client-provider';
import { createMockedMediaApi } from '@atlaskit/media-client/test-helpers/mocked-media-api';
import { generateSampleFileItem } from '@atlaskit/media-test-data/sample-file-items';

import * as mediaImageBaseModule from './mediaImage';
import { MediaImageWithErrorBoundary } from './mediaImageErrorBoundary';

let wasLoading = true,
	hadError = false;

describe('MediaImageWithErrorBoundary', () => {
	let MediaViewerWithMediaClientSpy: jest.SpyInstance;

	beforeEach(() => {
		MediaViewerWithMediaClientSpy = jest
			.spyOn(mediaImageBaseModule, 'MediaImageWithMediaClient')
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
				<MediaImageWithErrorBoundary
					identifier={identifier}
					mediaClientConfig={{} as MediaClientConfig}
				>
					{({ loading, error }) => {
						wasLoading = loading;
						hadError = error;
						return <div>placeholder</div>;
					}}
				</MediaImageWithErrorBoundary>
			</MockedMediaClientProvider>,
		);

		await expect(container).toBeAccessible();
	});

	it('should catch unexpected errors', async () => {
		const [fileItem, identifier] = generateSampleFileItem.workingVideo();
		const { mediaApi } = createMockedMediaApi(fileItem);
		const { findByText } = render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<MediaImageWithErrorBoundary
					identifier={identifier}
					mediaClientConfig={{} as MediaClientConfig}
				>
					{({ loading, error }) => {
						wasLoading = loading;
						hadError = error;
						return <div>placeholder</div>;
					}}
				</MediaImageWithErrorBoundary>
			</MockedMediaClientProvider>,
		);
		expect(MediaViewerWithMediaClientSpy).toHaveBeenCalled();
		expect(wasLoading).toBe(false);
		expect(hadError).toBe(true);
		expect(await findByText('placeholder')).toBeInTheDocument();
	});
});
