import React from 'react';

import { act, render, screen } from '@testing-library/react';

import { MockedMediaClientProvider } from '@atlaskit/media-client-react/mocked-media-client-provider';
import { createMockedMediaApi } from '@atlaskit/media-client/test-helpers/mocked-media-api';
import type { MediaClientConfig } from '@atlaskit/media-core/auth';
import { generateSampleFileItem } from '@atlaskit/media-test-data/sample-file-items';

import { loadMediaViewerChunk } from '../../../chunkLoaders';
import { MediaViewerPortal } from '../../../components/portal';
import { shouldUseInsetViewer } from '../../../shouldUseInsetViewer';
import { Blanket, InsetViewerShell } from '../../../viewerFrame';
import InsetModalSpinner from '../../../viewers/insetModalSpinner';
import ModalSpinner from '../../../viewers/modalSpinner';

jest.mock('../../../chunkLoaders', () => ({ loadMediaViewerChunk: jest.fn() }));
jest.mock('../../../components/portal', () => {
	const original = jest.requireActual('../../../components/portal');
	return { ...original, MediaViewerPortal: jest.fn(original.MediaViewerPortal) };
});
jest.mock('../../../shouldUseInsetViewer', () => ({ shouldUseInsetViewer: jest.fn() }));
jest.mock('../../../viewerFrame', () => {
	const original = jest.requireActual('../../../viewerFrame');
	return {
		...original,
		Blanket: jest.fn(original.Blanket),
		InsetViewerShell: jest.fn(original.InsetViewerShell),
	};
});
jest.mock('../../../viewers/insetModalSpinner', () => {
	const original = jest.requireActual('../../../viewers/insetModalSpinner');
	return { __esModule: true, default: jest.fn(original.default) };
});
jest.mock('../../../viewers/modalSpinner', () => {
	const original = jest.requireActual('../../../viewers/modalSpinner');
	return { __esModule: true, default: jest.fn(original.default) };
});

// lazy() keeps the viewer chunk once loaded, so each test loads a fresh copy of the loader. The
// copy uses the mocks above, as Jest made them outside it, and shares React through this mock.
jest.doMock('react', () => React);

const fakeMediaClientConfig = {} as MediaClientConfig;

describe('AsyncMediaViewer', () => {
	const extensions = { useInsetViewer: true };

	beforeEach(() => {
		jest.clearAllMocks();
	});

	// Renders a fresh loader whose viewer chunk loads when the test resolves it
	const renderLoader = () => {
		let resolveViewerChunk!: (chunk: Awaited<ReturnType<typeof loadMediaViewerChunk>>) => void;
		jest.mocked(loadMediaViewerChunk).mockReturnValue(
			new Promise((resolve) => {
				resolveViewerChunk = resolve;
			}),
		);

		let AsyncMediaViewer!: typeof import('../../../components/media-viewer-loader').default;
		jest.isolateModules(() => {
			AsyncMediaViewer = jest.requireActual('../../../components/media-viewer-loader').default;
		});

		const [fileItem, identifier] = generateSampleFileItem.workingVideo();
		const { mediaApi } = createMockedMediaApi(fileItem);

		render(
			<MockedMediaClientProvider mockedMediaApi={mediaApi}>
				<AsyncMediaViewer
					selectedItem={identifier}
					items={[identifier]}
					extensions={extensions}
					collectionName={identifier.collectionName || ''}
					mediaClientConfig={fakeMediaClientConfig}
				/>
			</MockedMediaClientProvider>,
		);

		return { resolveViewerChunk };
	};

	it('should show the full-screen spinner while the overlay viewer loads', async () => {
		jest.mocked(shouldUseInsetViewer).mockReturnValue(false);

		renderLoader();

		expect(shouldUseInsetViewer).toHaveBeenCalledWith(extensions);
		expect(ModalSpinner).toHaveBeenCalled();
		expect(InsetModalSpinner).not.toHaveBeenCalled();

		await expect(document.body).toBeAccessible();
	});

	it('should show the inset spinner in the viewer portal while the inset viewer loads', async () => {
		jest.mocked(shouldUseInsetViewer).mockReturnValue(true);

		renderLoader();

		expect(shouldUseInsetViewer).toHaveBeenCalledWith(extensions);
		expect(MediaViewerPortal).toHaveBeenCalledWith(
			{ children: expect.objectContaining({ type: InsetModalSpinner }) },
			expect.anything(),
		);
		expect(ModalSpinner).not.toHaveBeenCalled();

		await expect(document.body).toBeAccessible();
	});

	it('should render the inset viewer shell inside the blanket before and after the viewer loads', async () => {
		jest.mocked(shouldUseInsetViewer).mockReturnValue(true);

		const { resolveViewerChunk } = renderLoader();

		// While loading, the spinner renders the frame.
		expect(Blanket).toHaveBeenCalledWith(
			expect.objectContaining({
				'data-testid': 'media-modal-spinner-blanket',
				children: expect.objectContaining({ type: InsetViewerShell }),
			}),
			expect.anything(),
		);

		await act(async () => {
			resolveViewerChunk(jest.requireActual('../../../components/media-viewer-error-boundary'));
		});
		await screen.findByTestId('media-viewer-popup');

		// Once loaded, the viewer renders the same frame in its place.
		expect(Blanket).toHaveBeenCalledWith(
			expect.objectContaining({
				'data-testid': 'media-viewer-popup',
				children: expect.arrayContaining([expect.objectContaining({ type: InsetViewerShell })]),
			}),
			expect.anything(),
		);

		// eslint-disable-next-line @atlassian/a11y/no-violation-count
		await expect(document.body).toBeAccessible({ violationCount: 1 });
	});
});
