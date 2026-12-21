import React from 'react';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import type { MediaTraceContext } from '@atlaskit/media-common/analytics/types';
import { getRandomTelemetryId } from '@atlaskit/media-common/helpers';
import type { ProcessedFileState } from '@atlaskit/media-state/file-state';
import { awaitError } from '@atlaskit/media-test-helpers/await-error';
import { fakeMediaClient } from '@atlaskit/media-test-helpers/fakeMediaClient';
import { asMockFunction } from '@atlaskit/media-test-helpers/jestHelpers';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import * as buildImgErrorDiagnosticsModule from '../../../../../buildImgErrorDiagnostics';
import { getErrorDetail } from '../../../../../getErrorDetail';
import { getSecondaryErrorReason } from '../../../../../getSecondaryErrorReason';
import { MediaViewerError } from '../../../../../MediaViewerError';
import { ImageViewer, type ImageViewerProps } from '../../../../../viewers/image';
import {
	clearWarmedImages,
	getWarmedImageKey,
	hasWarmedImage,
	setWarmedImage,
} from '../../../../../warmedImages';

// Some tests below replace the global with a stub, so keep the real one for warm-ups.
const RealAbortController = AbortController;

const collectionName = 'some-collection';
const imageItem: ProcessedFileState = {
	id: 'some-id',
	status: 'processed',
	name: 'my image',
	size: 11222,
	mediaType: 'image',
	mimeType: 'image/jpeg',
	artifacts: {},
	representations: {
		image: {},
	},
};

const traceContext: MediaTraceContext = {
	traceId: getRandomTelemetryId(),
};

function setup(
	response: Promise<Blob>,
	props?: Partial<ImageViewerProps>,
	getImageWatermarkVersion: () => Promise<string | undefined> = () => Promise.resolve(undefined),
	shouldUseBinary = true,
) {
	const mediaClient = fakeMediaClient();
	asMockFunction(mediaClient.getImage).mockReturnValue(response);
	asMockFunction(mediaClient.mediaStore.getFileBinary).mockReturnValue(response);
	asMockFunction(mediaClient.file.getFileBinaryURL).mockResolvedValue('some-binary-url');
	asMockFunction(mediaClient.getClientId).mockResolvedValue(undefined);
	asMockFunction(mediaClient.getImageWatermarkVersion).mockImplementation(getImageWatermarkVersion);
	const onClose = jest.fn();
	const onLoaded = jest.fn();
	const onError = jest.fn();

	const component = render(
		<IntlProvider locale="en">
			<ImageViewer
				mediaClient={mediaClient}
				item={imageItem}
				imageLoadMode={shouldUseBinary ? 'binary' : undefined}
				collectionName={collectionName}
				onClose={onClose}
				onLoad={onLoaded}
				onError={onError}
				traceContext={traceContext}
				{...props}
			/>
		</IntlProvider>,
	);

	return { mediaClient, component, onClose, onLoaded, onError };
}

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('ImageViewer', () => {
	beforeEach(() => {
		global.AbortController = RealAbortController;
	});

	describe('when binary image loading is disabled', () => {
		beforeEach(() => {
			clearWarmedImages();
		});

		afterEach(() => {
			clearWarmedImages();
		});

		it.each([undefined, 'rendition'] as const)(
			'fetches the capped rendition for mode %s',
			async (imageLoadMode) => {
				const { mediaClient } = setup(
					Promise.resolve(new Blob()),
					{ imageLoadMode },
					undefined,
					false,
				);

				await screen.findByTestId('media-viewer-image');

				expect(mediaClient.getImage).toHaveBeenCalledWith(
					imageItem.id,
					{ collection: collectionName, mode: 'fit' },
					expect.any(RealAbortController),
					true,
					traceContext,
				);
				expect(mediaClient.mediaStore.getFileBinary).not.toHaveBeenCalled();
			},
		);

		it('keeps an existing preview without fetching image bytes', async () => {
			const { mediaClient } = setup(
				Promise.resolve(new Blob()),
				{ item: { ...imageItem, preview: { value: 'blob:cached-preview', origin: 'remote' } } },
				undefined,
				false,
			);

			const image = await screen.findByTestId('media-viewer-image');

			expect(image).toHaveAttribute('src', 'blob:cached-preview');
			expect(mediaClient.getImage).not.toHaveBeenCalled();
			expect(mediaClient.mediaStore.getFileBinary).not.toHaveBeenCalled();
		});

		it('reuses a warmed rendition for a browser-supported image', async () => {
			const key = getWarmedImageKey({
				id: imageItem.id,
				collectionName,
				watermarkVersion: undefined,
			});
			setWarmedImage(key, {
				image: Promise.resolve(new Blob([], { type: 'image/jpeg' })),
				controller: new RealAbortController(),
			});
			const { mediaClient } = setup(Promise.resolve(new Blob()), undefined, undefined, false);

			await screen.findByTestId('media-viewer-image');

			expect(hasWarmedImage(key)).toBe(false);
			expect(mediaClient.getImage).not.toHaveBeenCalled();
			expect(mediaClient.mediaStore.getFileBinary).not.toHaveBeenCalled();
		});
	});

	describe.each(['preview', 'rendition', 'warm-up'])('MIME normalization for %s', (source) => {
		const warmedKey = getWarmedImageKey({
			id: imageItem.id,
			collectionName,
			watermarkVersion: undefined,
		});

		const setupImageSource = (blob: Blob, mimeType = imageItem.mimeType) => {
			if (source === 'warm-up') {
				setWarmedImage(warmedKey, {
					image: Promise.resolve(blob),
					controller: new RealAbortController(),
				});
			}
			return setup(
				Promise.resolve(blob),
				{
					item: {
						...imageItem,
						mimeType,
						preview: source === 'preview' ? { value: blob, origin: 'remote' } : undefined,
					},
				},
				undefined,
				false,
			);
		};

		beforeEach(() => {
			passGate('platform_media_unsupported_mime_routing');
			jest.spyOn(URL, 'createObjectURL');
			clearWarmedImages();
		});

		afterEach(() => {
			clearWarmedImages();
			jest.restoreAllMocks();
		});

		it.each([
			'image/png; charset=binary',
			'image/jpeg; charset=binary',
			' IMAGE/JPEG ; charset=binary ',
		])('renders supported MIME %s without modifying the blob', async (mimeType) => {
			const blob = new Blob(['original image bytes'], { type: mimeType });
			const { mediaClient, onError } = setupImageSource(blob);

			await screen.findByTestId('media-viewer-image');

			expect(onError).not.toHaveBeenCalled();
			expect(jest.mocked(URL.createObjectURL).mock.calls[0]?.[0]).toBe(blob);
			expect(mediaClient.mediaStore.getFileBinary).not.toHaveBeenCalled();
			expect(mediaClient.getImage).toHaveBeenCalledTimes(source === 'rendition' ? 1 : 0);
			expect(hasWarmedImage(warmedKey)).toBe(false);
		});

		it('still rejects a parameterized unsupported MIME type', async () => {
			const { onError } = setupImageSource(new Blob([], { type: 'image/tiff; charset=binary' }));

			await waitFor(() =>
				expect(onError).toHaveBeenCalledWith(
					expect.objectContaining({ primaryReason: 'imageviewer-unsupported-mime' }),
				),
			);
			expect(screen.queryByTestId('media-viewer-image')).not.toBeInTheDocument();
		});

		it('normalizes the declared MIME when the response MIME is empty', async () => {
			const { mediaClient, onError } = setupImageSource(
				new Blob(),
				' IMAGE/JPEG ; charset=binary ',
			);

			await screen.findByTestId('media-viewer-image');

			expect(onError).not.toHaveBeenCalled();
			expect(mediaClient.file.getFileBinaryURL).toHaveBeenCalledWith(imageItem.id, collectionName);
		});
	});

	describe('ordinary uploads without a loading override', () => {
		it('retains an ordinary upload preview', async () => {
			const { mediaClient } = setup(Promise.resolve(new Blob()), {
				imageLoadMode: undefined,
				item: { ...imageItem, preview: { value: 'blob:ordinary-preview', origin: 'remote' } },
			});

			expect(await screen.findByTestId('media-viewer-image')).toHaveAttribute(
				'src',
				'blob:ordinary-preview',
			);
			expect(mediaClient.getImage).not.toHaveBeenCalled();
			expect(mediaClient.mediaStore.getFileBinary).not.toHaveBeenCalled();
		});

		it('reuses an ordinary upload hover warm-up', async () => {
			const key = getWarmedImageKey({
				id: imageItem.id,
				collectionName,
				watermarkVersion: undefined,
			});
			setWarmedImage(key, {
				image: Promise.resolve(new Blob()),
				controller: new RealAbortController(),
			});
			const { mediaClient } = setup(Promise.resolve(new Blob()), { imageLoadMode: undefined });

			await screen.findByTestId('media-viewer-image');

			expect(mediaClient.getImage).not.toHaveBeenCalled();
			expect(mediaClient.mediaStore.getFileBinary).not.toHaveBeenCalled();
			expect(hasWarmedImage(key)).toBe(false);
			clearWarmedImages();
		});
	});

	describe('loading mode changes with in-flight requests', () => {
		const deferred = <T,>() => {
			let resolve: (value: T) => void = () => {};
			let reject: (error: Error) => void = () => {};
			const promise = new Promise<T>((res, rej) => {
				resolve = res;
				reject = rej;
			});
			return { promise, resolve, reject };
		};

		const switchToBinary = (
			{ component, mediaClient, onClose, onLoaded, onError }: ReturnType<typeof setup>,
			item = imageItem,
		) => {
			component.rerender(
				<IntlProvider locale="en">
					<ImageViewer
						mediaClient={mediaClient}
						item={item}
						imageLoadMode="binary"
						collectionName={collectionName}
						onClose={onClose}
						onLoad={onLoaded}
						onError={onError}
						traceContext={traceContext}
					/>
				</IntlProvider>,
			);
		};

		beforeEach(() => {
			clearWarmedImages();
			jest.spyOn(URL, 'createObjectURL');
			jest.spyOn(URL, 'revokeObjectURL');
		});

		afterEach(() => {
			clearWarmedImages();
			jest.restoreAllMocks();
		});

		describe.each(['rendition', 'preview', 'warm-up'])('stale %s URL lookup', (source) => {
			it.each(['resolve', 'reject'] as const)(
				'keeps the binary image when the old URL lookup completes with %s',
				async (result) => {
					const oldUrl = deferred<string>();
					const rendition = new Blob(['rendition'], { type: 'image/jpeg' });
					const binary = new Blob(['original'], { type: 'image/jpeg' });
					jest
						.mocked(URL.createObjectURL)
						.mockImplementation((blob) => (blob === binary ? 'blob:binary' : 'blob:rendition'));
					if (source === 'warm-up') {
						const key = getWarmedImageKey({
							id: imageItem.id,
							collectionName,
							watermarkVersion: undefined,
						});
						setWarmedImage(key, {
							image: Promise.resolve(rendition),
							controller: new RealAbortController(),
						});
					}
					const item: ProcessedFileState = {
						...imageItem,
						preview: source === 'preview' ? { value: rendition, origin: 'remote' } : undefined,
					};
					const viewer = setup(Promise.resolve(rendition), { item, imageLoadMode: 'rendition' });
					asMockFunction(viewer.mediaClient.file.getFileBinaryURL).mockReturnValueOnce(
						oldUrl.promise,
					);
					asMockFunction(viewer.mediaClient.mediaStore.getFileBinary).mockResolvedValue(binary);
					await waitFor(() =>
						expect(viewer.mediaClient.file.getFileBinaryURL).toHaveBeenCalledTimes(1),
					);

					switchToBinary(viewer, item);
					expect(await screen.findByTestId('media-viewer-image')).toHaveAttribute(
						'src',
						'blob:binary',
					);
					await act(async () => {
						if (result === 'resolve') {
							oldUrl.resolve('old-binary-download-url');
						} else {
							oldUrl.reject(new Error('obsolete URL lookup failed'));
						}
						await oldUrl.promise.catch(() => undefined);
					});

					expect(screen.getByTestId('media-viewer-image')).toHaveAttribute('src', 'blob:binary');
					expect(viewer.onError).not.toHaveBeenCalled();
					expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:rendition');
					expect(URL.revokeObjectURL).not.toHaveBeenCalledWith('blob:binary');
				},
			);
		});

		it.each(['resolve', 'reject'] as const)(
			'discards an old rendition download that completes with %s',
			async (result) => {
				const download = deferred<Blob>();
				const binary = new Blob(['original'], { type: 'image/jpeg' });
				jest.mocked(URL.createObjectURL).mockReturnValue('blob:binary');
				const viewer = setup(download.promise, { imageLoadMode: 'rendition' });
				asMockFunction(viewer.mediaClient.mediaStore.getFileBinary).mockResolvedValue(binary);
				await waitFor(() => expect(viewer.mediaClient.getImage).toHaveBeenCalledTimes(1));

				switchToBinary(viewer);
				await screen.findByTestId('media-viewer-image');
				await act(async () => {
					if (result === 'resolve') {
						download.resolve(new Blob(['obsolete rendition'], { type: 'image/jpeg' }));
					} else {
						download.reject(new Error('obsolete download failed'));
					}
					await download.promise.catch(() => undefined);
				});

				expect(screen.getByTestId('media-viewer-image')).toHaveAttribute('src', 'blob:binary');
				expect(viewer.onError).not.toHaveBeenCalled();
				expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
				expect(URL.createObjectURL).toHaveBeenCalledWith(binary);
				expect(viewer.mediaClient.file.getFileBinaryURL).toHaveBeenCalledTimes(1);
			},
		);

		it('does not start an obsolete fetch while the client ID is resolving', async () => {
			const viewer = setup(Promise.resolve(new Blob()), { imageLoadMode: 'rendition' });

			switchToBinary(viewer);
			await screen.findByTestId('media-viewer-image');

			expect(viewer.mediaClient.getImage).not.toHaveBeenCalled();
			expect(viewer.mediaClient.mediaStore.getFileBinary).toHaveBeenCalledTimes(1);
		});

		it('releases a pending object URL when its lookup finishes after unmount', async () => {
			const oldUrl = deferred<string>();
			jest.mocked(URL.createObjectURL).mockReturnValue('blob:pending');
			const viewer = setup(Promise.resolve(new Blob()), { imageLoadMode: 'rendition' });
			asMockFunction(viewer.mediaClient.file.getFileBinaryURL).mockReturnValueOnce(oldUrl.promise);
			await waitFor(() =>
				expect(viewer.mediaClient.file.getFileBinaryURL).toHaveBeenCalledTimes(1),
			);

			viewer.component.unmount();
			await act(async () => {
				oldUrl.resolve('old-binary-download-url');
				await oldUrl.promise;
			});

			expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:pending');
			expect(viewer.onError).not.toHaveBeenCalled();
		});
	});

	describe('binary image loading', () => {
		beforeEach(() => {
			jest.spyOn(URL, 'createObjectURL');
			clearWarmedImages();
		});

		afterEach(() => {
			clearWarmedImages();
			jest.restoreAllMocks();
		});

		it('reloads the same file when its loading mode changes', async () => {
			const { mediaClient, component, onClose, onLoaded, onError } = setup(
				Promise.resolve(new Blob([], { type: 'image/jpeg' })),
			);
			await screen.findByTestId('media-viewer-image');
			expect(mediaClient.mediaStore.getFileBinary).toHaveBeenCalledTimes(1);

			const renderMode = (imageLoadMode: ImageViewerProps['imageLoadMode']) => (
				<IntlProvider locale="en">
					<ImageViewer
						mediaClient={mediaClient}
						item={imageItem}
						imageLoadMode={imageLoadMode}
						collectionName={collectionName}
						onClose={onClose}
						onLoad={onLoaded}
						onError={onError}
						traceContext={traceContext}
					/>
				</IntlProvider>
			);
			component.rerender(renderMode('rendition'));
			await waitFor(() => expect(mediaClient.getImage).toHaveBeenCalledTimes(1));
			await screen.findByTestId('media-viewer-image');

			component.rerender(renderMode('binary'));
			await waitFor(() => expect(mediaClient.mediaStore.getFileBinary).toHaveBeenCalledTimes(2));
			await screen.findByTestId('media-viewer-image');
			expect(mediaClient.getImage).toHaveBeenCalledTimes(1);
		});

		it.each(['image/png', 'image/jpeg'])(
			'renders the original %s binary without re-encoding',
			async (mimeType) => {
				const binary = new Blob(['original image bytes'], { type: mimeType });
				const { mediaClient } = setup(Promise.resolve(binary), {
					item: { ...imageItem, mimeType },
				});

				await screen.findByTestId('media-viewer-image');

				expect(mediaClient.mediaStore.getFileBinary).toHaveBeenCalledWith(
					imageItem.id,
					collectionName,
					expect.any(RealAbortController),
				);
				expect(mediaClient.getImage).not.toHaveBeenCalled();
				expect(jest.mocked(URL.createObjectURL).mock.calls[0]?.[0]).toBe(binary);
			},
		);

		it.each([
			['image/png', 'application/octet-stream'],
			['image/jpeg', 'application/octet-stream'],
			['image/png', 'binary/octet-stream'],
			['image/jpeg', 'binary/octet-stream'],
			['image/png', 'application/octet-stream; charset=binary'],
			['image/jpeg', 'application/octet-stream; charset=binary'],
			['image/png', 'binary/octet-stream; charset=binary'],
			['image/jpeg', 'binary/octet-stream; charset=binary'],
			['image/png', ' APPLICATION/OCTET-STREAM ; charset=binary '],
			['image/jpeg', ' BINARY/OCTET-STREAM ; charset=binary '],
			['image/png', 'image/png; charset=binary'],
			['image/jpeg', 'image/jpeg; charset=binary'],
			['image/png', ' IMAGE/PNG ; charset=binary '],
			['image/jpeg', ' IMAGE/JPEG ; charset=binary '],
			['image/png', ''],
			['image/jpeg', ''],
			['image/png; charset=binary', ''],
			[' IMAGE/JPEG ; charset=binary ', ''],
			['image/png; charset=binary', 'application/octet-stream; charset=binary'],
			[' IMAGE/JPEG ; charset=binary ', 'binary/octet-stream; charset=binary'],
		])('renders declared %s when the binary MIME is %s', async (mimeType, responseMimeType) => {
			passGate('platform_media_unsupported_mime_routing');
			const binary = new Blob(['original image bytes'], { type: responseMimeType });
			const { mediaClient, onError } = setup(Promise.resolve(binary), {
				item: { ...imageItem, mimeType },
			});

			await screen.findByTestId('media-viewer-image');

			expect(onError).not.toHaveBeenCalled();
			expect(mediaClient.mediaStore.getFileBinary).toHaveBeenCalledWith(
				imageItem.id,
				collectionName,
				expect.any(RealAbortController),
			);
			expect(mediaClient.file.getFileBinaryURL).toHaveBeenCalledWith(imageItem.id, collectionName);
			expect(mediaClient.getImage).not.toHaveBeenCalled();
			expect(jest.mocked(URL.createObjectURL).mock.calls[0]?.[0]).toBe(binary);
		});

		it.each([
			{ mimeType: imageItem.mimeType, hasPreview: false },
			{ mimeType: imageItem.mimeType, hasPreview: true },
			{ mimeType: ' IMAGE/JPEG ; charset=binary ', hasPreview: false },
			{ mimeType: ' IMAGE/JPEG ; charset=binary ', hasPreview: true },
		])(
			'bypasses warmed renditions for $mimeType with cached preview: $hasPreview',
			async ({ mimeType, hasPreview }) => {
				const rendition = new Blob(['rendition'], { type: 'image/png' });
				const binary = new Blob(['original'], { type: 'image/png' });
				const key = getWarmedImageKey({
					id: imageItem.id,
					collectionName,
					watermarkVersion: undefined,
				});
				setWarmedImage(key, {
					image: Promise.resolve(rendition),
					controller: new RealAbortController(),
				});
				const { mediaClient } = setup(Promise.resolve(binary), {
					item: {
						...imageItem,
						mimeType,
						preview: hasPreview ? { value: rendition, origin: 'remote' } : undefined,
					},
				});

				await screen.findByTestId('media-viewer-image');

				expect(jest.mocked(URL.createObjectURL).mock.calls[0]?.[0]).toBe(binary);
				expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
				expect(mediaClient.getImage).not.toHaveBeenCalled();
				expect(hasWarmedImage(key)).toBe(true);
			},
		);

		it('keeps the local preview while the image is uploading', async () => {
			const preview = new Blob(['local image'], { type: 'image/png' });
			const { mediaClient } = setup(Promise.resolve(new Blob()), {
				item: {
					...imageItem,
					status: 'uploading',
					progress: 0.5,
					preview: { value: preview, origin: 'local' },
				},
			});

			await screen.findByTestId('media-viewer-image');

			expect(jest.mocked(URL.createObjectURL).mock.calls[0]?.[0]).toBe(preview);
			expect(mediaClient.mediaStore.getFileBinary).not.toHaveBeenCalled();
		});

		it('keeps image conversion for formats the browser cannot display', async () => {
			const { mediaClient } = setup(Promise.resolve(new Blob([], { type: 'image/png' })), {
				item: { ...imageItem, mimeType: 'image/heic' },
			});

			await screen.findByTestId('media-viewer-image');

			expect(mediaClient.mediaStore.getFileBinary).not.toHaveBeenCalled();
			expect(mediaClient.getImage).toHaveBeenCalledTimes(1);
		});

		it('reports binary fetch failures without falling back to a rendition', async () => {
			const { mediaClient, onError } = setup(Promise.reject(new Error('binary fetch failed')));

			await waitFor(() =>
				expect(onError).toHaveBeenCalledWith(
					expect.objectContaining({ primaryReason: 'imageviewer-fetch-url' }),
				),
			);
			expect(mediaClient.getImage).not.toHaveBeenCalled();
		});

		it('aborts an in-flight binary request when the viewer closes', async () => {
			const { mediaClient, component } = setup(new Promise<Blob>(() => {}));
			await waitFor(() => expect(mediaClient.mediaStore.getFileBinary).toHaveBeenCalled());
			const controller = asMockFunction(mediaClient.mediaStore.getFileBinary).mock.calls[0]?.[2];

			component.unmount();

			expect(controller?.signal.aborted).toBe(true);
		});
	});

	describe('unsupported MIME routing (platform_media_unsupported_mime_routing)', () => {
		describe('platform_media_unsupported_mime_routing is on when unsupported MIME routing is enabled', () => {
			beforeEach(() => {
				passGate('platform_media_unsupported_mime_routing');
			});

			it('fails fast with `imageviewer-unsupported-mime` when the fetched blob is a non-decodable image type', async () => {
				// Declared unsupported and JIT transformation did not change it.
				const response = Promise.resolve(new Blob([], { type: 'image/heic' }));
				const { mediaClient, onError } = setup(response, {
					item: {
						...imageItem,
						mimeType: 'image/heic',
					},
				});

				await waitFor(() => expect(onError).toHaveBeenCalled());
				const error = onError.mock.calls[0][0] as MediaViewerError;
				expect(error).toBeInstanceOf(MediaViewerError);
				expect(error.primaryReason).toBe('imageviewer-unsupported-mime');
				// Should not render a doomed <img> for the undecodable blob
				expect(screen.queryByTestId('media-viewer-image')).not.toBeInTheDocument();
				// Should not waste a binary URL fetch
				expect(mediaClient.file.getFileBinaryURL).not.toHaveBeenCalled();
			});

			it.each([
				'image/tiff',
				'image/tiff; charset=binary',
				'application/octet-stream-extra; charset=binary',
			])('rejects binary MIME %s despite a supported declared image type', async (mimeType) => {
				const response = Promise.resolve(new Blob([], { type: mimeType }));
				const { mediaClient, onError } = setup(response, {
					item: {
						...imageItem,
						mimeType: 'image/jpeg',
					},
				});

				await waitFor(() => expect(onError).toHaveBeenCalled());
				const error = onError.mock.calls[0][0] as MediaViewerError;
				expect(error.primaryReason).toBe('imageviewer-unsupported-mime');
				expect(screen.queryByTestId('media-viewer-image')).not.toBeInTheDocument();
				expect(mediaClient.file.getFileBinaryURL).not.toHaveBeenCalled();
			});

			it('renders the <img> when JIT transformation produced a decodable type despite an unsupported declared type', async () => {
				// Declared unsupported (e.g. TIFF) but JIT transformed it to a decodable JPEG.
				const response = Promise.resolve(new Blob([], { type: 'image/jpeg' }));
				const { onError } = setup(response, {
					item: {
						...imageItem,
						mimeType: 'image/tiff',
					},
				});

				await waitFor(() =>
					expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument(),
				);
				expect(screen.getByTestId('media-viewer-image')).toBeInTheDocument();
				expect(onError).not.toHaveBeenCalled();
			});

			it('still renders the <img> for decodable image types', async () => {
				const response = Promise.resolve(new Blob([], { type: 'image/png' }));
				const { onError } = setup(response, {
					item: {
						...imageItem,
						mimeType: 'image/png',
					},
				});

				await waitFor(() =>
					expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument(),
				);
				expect(screen.getByTestId('media-viewer-image')).toBeInTheDocument();
				expect(onError).not.toHaveBeenCalled();
			});

			it('falls back to the declared mimeType when the fetched blob has no type', async () => {
				// e.g. a preview provided as a plain URL string, or a blob with an empty type.
				const response = Promise.resolve(new Blob());
				const { onError } = setup(response, {
					item: {
						...imageItem,
						mimeType: 'image/heic',
					},
				});

				await waitFor(() => expect(onError).toHaveBeenCalled());
				const error = onError.mock.calls[0][0] as MediaViewerError;
				expect(error.primaryReason).toBe('imageviewer-unsupported-mime');
			});
		});

		describe('platform_media_unsupported_mime_routing is off when unsupported MIME routing is disabled', () => {
			it('does not route non-decodable image types (legacy behaviour)', async () => {
				failGate('platform_media_unsupported_mime_routing');

				const response = Promise.resolve(new Blob([], { type: 'image/heic' }));
				const { onError } = setup(response, {
					item: {
						...imageItem,
						mimeType: 'image/heic',
					},
				});

				await waitFor(() =>
					expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument(),
				);
				// Legacy path still hands the blob to <img>; no fail-fast error from init()
				expect(onError).not.toHaveBeenCalledWith(
					expect.objectContaining({ primaryReason: 'imageviewer-unsupported-mime' }),
				);
				expect(screen.getByTestId('media-viewer-image')).toBeInTheDocument();
			});
		});
	});

	it('assigns an object url for images when successful', async () => {
		const response = Promise.resolve(new Blob());
		setup(response);

		await waitFor(() => expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument());

		const imageElm = screen.getByTestId('media-viewer-image');
		expect(imageElm.getAttribute('src')).toBe('mock result of URL.createObjectURL()');
	});

	it('should not try get originalBinaryImageUrl while a local file is uploading', async () => {
		const response = Promise.resolve(new Blob());
		const { mediaClient } = setup(response, {
			item: {
				...imageItem,
				status: 'uploading',
				progress: 0.5,
				preview: {
					value: new File([], 'some-file-name'),
					origin: 'local',
				},
			},
		});
		await waitFor(() => expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument());
		expect(mediaClient.file.getFileBinaryURL).not.toHaveBeenCalled();
	});

	it('should not try get originalBinaryImageUrl when is file is not an image', async () => {
		const response = Promise.resolve(new Blob());
		const { mediaClient } = setup(response, {
			item: {
				...imageItem,
				mediaType: 'unknown',
			},
		});

		await waitFor(() => expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument());
		expect(mediaClient.file.getFileBinaryURL).not.toHaveBeenCalled();
	});

	it('should not try get originalBinaryImageUrl when has unsupported mime type', async () => {
		const response = Promise.resolve(new Blob());
		const { mediaClient } = setup(response, {
			item: {
				...imageItem,
				mimeType: 'image/heic',
			},
		});

		await waitFor(() => expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument());
		expect(mediaClient.file.getFileBinaryURL).not.toHaveBeenCalled();
	});

	it('should not update state when image fetch request is cancelled', async () => {
		const abort = jest.fn();
		class FakeAbortController {
			abort = abort;
			signal = {
				aborted: true,
			};
		}
		(global as any).AbortController = FakeAbortController;

		const response = Promise.reject(new Error('Error: User aborted request'));
		setup(response);
		await screen.findByLabelText('Loading file...');

		await awaitError(response, 'Error: User aborted request');

		await screen.findByLabelText('Loading file...');
		// Explicit asssertion required despite checks above, otherwise the test will fail assertion check.
		expect(1).toBe(1);
	});

	it('should not call `onLoad` callback when image fetch request is cancelled', async () => {
		const abort = jest.fn();
		class FakeAbortController {
			abort = abort;
			signal = {
				aborted: true,
			};
		}
		(global as any).AbortController = FakeAbortController;

		const response = Promise.reject(new Error('Error: User aborted request'));
		const { onLoaded } = setup(response);

		expect(onLoaded).not.toHaveBeenCalled();

		await awaitError(response, 'Error: User aborted request');

		expect(onLoaded).not.toHaveBeenCalled();
	});

	it('cancels an image fetch request when unmounted', async () => {
		const abort = jest.fn();
		class FakeAbortController {
			abort = abort;
			signal = {
				aborted: true,
			};
		}
		(global as any).AbortController = FakeAbortController;
		const response: any = new Promise(() => {});
		const { component } = setup(response);

		// Wait for async init operations (getClientId) to complete before unmounting
		await new Promise((resolve) => setTimeout(resolve, 0));

		component.unmount();

		await waitFor(() => {
			expect(abort).toHaveBeenCalled();
		});
	});

	it('revokes an existing object url when unmounted', async () => {
		global.URL.revokeObjectURL = jest.fn();

		const response = Promise.resolve(new Blob());
		const { component } = setup(response);

		// make sure unmount happens after loading finish
		await waitFor(() => expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument());
		component.unmount();

		await waitFor(() => {
			expect(URL.revokeObjectURL).toHaveBeenCalled();
		});
	});

	it('should fetch the image binary when no preview is present', async () => {
		const response = Promise.resolve(new Blob());
		const { mediaClient } = setup(response);

		await waitFor(() => expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument());

		expect(mediaClient.mediaStore.getFileBinary).toHaveBeenCalledWith(
			'some-id',
			'some-collection',
			expect.any(RealAbortController),
		);
		expect(mediaClient.getImage).not.toHaveBeenCalled();
	});

	it('should not call mediaClient.getImage when image representation and a preview is present', async () => {
		const response = Promise.resolve(new Blob());
		const { mediaClient } = setup(response, {
			item: { ...imageItem, preview: { value: new Blob() } },
		});

		await waitFor(() => expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument());

		expect(mediaClient.getImage).not.toHaveBeenCalled();
	});

	it('should not call mediaClient.getImage when image representation is not present', async () => {
		const response = Promise.resolve(new Blob());
		const { mediaClient } = setup(response, {
			item: {
				...imageItem,
				representations: {},
			},
		});

		expect(mediaClient.getImage).not.toHaveBeenCalled();
	});

	it('MSW-700: clicking on background of ImageViewer does not close it', async () => {
		const response = Promise.resolve(new Blob());
		const {
			component: { container },
			onClose,
		} = setup(response);

		await waitFor(() => expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument());

		fireEvent.click(container);

		expect(onClose).not.toHaveBeenCalled();
	});

	describe('src onerror diagnostics', () => {
		it('attaches a descriptive secondaryError to imageviewer-src-onerror', async () => {
			const response = Promise.resolve(new Blob());
			const { onError } = setup(response, {
				item: {
					...imageItem,
					mimeType: 'image/png',
				},
			});

			await waitFor(() =>
				expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument(),
			);
			const imageElm = screen.getByTestId('media-viewer-image');
			fireEvent.error(imageElm);

			expect(onError).toHaveBeenCalled();
			const error = onError.mock.calls[0][0] as MediaViewerError;
			expect(error).toBeInstanceOf(MediaViewerError);
			expect(error.primaryReason).toBe('imageviewer-src-onerror');
			expect(error.secondaryError).toBeInstanceOf(Error);
			// errorDetail (downstream analytics) is now descriptive instead of `unknown`
			const detail = getErrorDetail(error);
			expect(detail).not.toBe('unknown');
			expect(detail).toContain('mimeType=image/png');
			expect(detail).toContain('isBrowserDecodable=true');
			expect(detail).toContain('naturalWidth=');
			expect(detail).toContain('failedSrcType=');
			// secondaryReason becomes a concrete `nativeError` instead of `unknown`
			expect(getSecondaryErrorReason(error)).toBe('nativeError');
		});

		it('still emits imageviewer-src-onerror without crashing when diagnostics building throws', async () => {
			// Diagnostics are best-effort: if buildImgErrorDiagnostics throws, onImgError
			// must fall back to no secondaryError rather than turn a handled image error
			// into an unhandled exception.
			const spy = jest
				.spyOn(buildImgErrorDiagnosticsModule, 'buildImgErrorDiagnostics')
				.mockImplementation(() => {
					throw new Error('boom');
				});

			try {
				const response = Promise.resolve(new Blob());
				const { onError } = setup(response, {
					item: {
						...imageItem,
						mimeType: 'image/png',
					},
				});

				await waitFor(() =>
					expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument(),
				);
				const imageElm = screen.getByTestId('media-viewer-image');

				expect(() => fireEvent.error(imageElm)).not.toThrow();

				expect(onError).toHaveBeenCalled();
				const error = onError.mock.calls[0][0] as MediaViewerError;
				expect(error).toBeInstanceOf(MediaViewerError);
				expect(error.primaryReason).toBe('imageviewer-src-onerror');
				// Falls back to the previous opaque reporting when diagnostics fail.
				expect(error.secondaryError).toBeUndefined();
				expect(getErrorDetail(error)).toBe('unknown');
				expect(getSecondaryErrorReason(error)).toBe('unknown');
			} finally {
				spy.mockRestore();
			}
		});
	});

	describe('taking a warmed image for a format requiring conversion', () => {
		const setupRendition = (
			response: Promise<Blob>,
			props?: Partial<ImageViewerProps>,
			getImageWatermarkVersion?: () => Promise<string | undefined>,
		) =>
			setup(
				response,
				{ item: { ...imageItem, mimeType: 'image/heic' }, ...props },
				getImageWatermarkVersion,
			);

		const keyFor = (watermarkVersion: string | undefined) =>
			getWarmedImageKey({ id: imageItem.id, collectionName, watermarkVersion });
		const warmedKey = keyFor(undefined);

		const warmUp = (image: Promise<Blob>, key = warmedKey) => {
			const warmed = { image, controller: new RealAbortController() };
			setWarmedImage(key, warmed);
			return warmed;
		};

		const deferredBlob = () => {
			let resolve: (blob: Blob) => void = () => {};
			let reject: (error: Error) => void = () => {};
			const promise = new Promise<Blob>((res, rej) => {
				resolve = res;
				reject = rej;
			});
			return { promise, resolve, reject };
		};

		beforeEach(() => {
			clearWarmedImages();
		});

		afterEach(() => {
			clearWarmedImages();
		});

		it('takes a warm-up instead of issuing a second request', async () => {
			warmUp(Promise.resolve(new Blob([], { type: 'image/png' })));

			const { mediaClient } = setupRendition(Promise.resolve(new Blob([], { type: 'image/png' })));

			await waitFor(() =>
				expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument(),
			);

			expect(mediaClient.getImage).not.toHaveBeenCalled();
			expect(hasWarmedImage(warmedKey)).toBe(false);
			expect(screen.getByTestId('media-viewer-image')).toBeInTheDocument();
		});

		it('makes its own request when there is no warm-up, as in the control arm', async () => {
			const { mediaClient } = setupRendition(Promise.resolve(new Blob([], { type: 'image/png' })));

			await waitFor(() =>
				expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument(),
			);

			expect(mediaClient.getImage).toHaveBeenCalledTimes(1);
			// Nothing to take, so the viewer doesn't resolve the watermark version either.
			expect(mediaClient.getImageWatermarkVersion).not.toHaveBeenCalled();
		});

		describe('watermark version', () => {
			it('leaves the warm-up in the store when closed while the version resolves', async () => {
				const createObjectURL = jest.spyOn(URL, 'createObjectURL');
				const warmed = warmUp(Promise.resolve(new Blob([], { type: 'image/png' })));
				let resolveVersion: (version: string | undefined) => void = () => {};

				const { mediaClient, component } = setupRendition(
					Promise.resolve(new Blob([], { type: 'image/png' })),
					undefined,
					() =>
						new Promise((resolve) => {
							resolveVersion = resolve;
						}),
				);
				await waitFor(() => expect(mediaClient.getImageWatermarkVersion).toHaveBeenCalled());

				component.unmount();
				resolveVersion(undefined);
				await new Promise((resolve) => setTimeout(resolve, 0));

				// Not taken by the closed viewer, so the store still aborts it on expiry.
				expect(hasWarmedImage(warmedKey)).toBe(true);
				expect(warmed.controller.signal.aborted).toBe(false);
				expect(createObjectURL).not.toHaveBeenCalled();
				expect(mediaClient.getImage).not.toHaveBeenCalled();
				createObjectURL.mockRestore();
			});

			it('takes a warm-up made with the same watermark version', async () => {
				const key = keyFor('version-1');
				warmUp(Promise.resolve(new Blob([], { type: 'image/png' })), key);

				const { mediaClient } = setupRendition(
					Promise.resolve(new Blob([], { type: 'image/png' })),
					undefined,
					() => Promise.resolve('version-1'),
				);

				await waitFor(() =>
					expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument(),
				);

				expect(mediaClient.getImageWatermarkVersion).toHaveBeenCalledWith(collectionName);
				expect(mediaClient.getImage).not.toHaveBeenCalled();
				expect(hasWarmedImage(key)).toBe(false);
			});

			it('makes its own request when the warm-up has an older watermark version', async () => {
				const staleKey = keyFor('version-1');
				warmUp(Promise.resolve(new Blob([], { type: 'image/png' })), staleKey);

				const { mediaClient } = setupRendition(
					Promise.resolve(new Blob([], { type: 'image/png' })),
					undefined,
					() => Promise.resolve('version-2'),
				);

				await waitFor(() =>
					expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument(),
				);

				expect(mediaClient.getImage).toHaveBeenCalledTimes(1);
				// Left for the store to expire, never handed to this viewer.
				expect(hasWarmedImage(staleKey)).toBe(true);
			});

			it('makes its own request when the watermark version cannot be resolved', async () => {
				warmUp(Promise.resolve(new Blob([], { type: 'image/png' })));

				const { mediaClient } = setupRendition(
					Promise.resolve(new Blob([], { type: 'image/png' })),
					undefined,
					() => Promise.reject(new Error('auth failed')),
				);

				await waitFor(() =>
					expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument(),
				);

				expect(mediaClient.getImage).toHaveBeenCalledTimes(1);
				expect(hasWarmedImage(warmedKey)).toBe(true);
			});
		});

		it('falls back to its own request when a taken warm-up fails', async () => {
			const download = deferredBlob();
			warmUp(download.promise);

			const { mediaClient, onError } = setupRendition(
				Promise.resolve(new Blob([], { type: 'image/png' })),
			);
			await waitFor(() => expect(hasWarmedImage(warmedKey)).toBe(false));

			download.reject(new Error('warm-up failed'));

			await waitFor(() =>
				expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument(),
			);
			expect(mediaClient.getImage).toHaveBeenCalledTimes(1);
			expect(onError).not.toHaveBeenCalled();
			expect(screen.getByTestId('media-viewer-image')).toBeInTheDocument();
		});

		it('aborts a taken warm-up and shows nothing when closed mid-download', async () => {
			const createObjectURL = jest.spyOn(URL, 'createObjectURL');
			const download = deferredBlob();
			const warmed = warmUp(download.promise);

			const { mediaClient, component } = setupRendition(
				Promise.resolve(new Blob([], { type: 'image/png' })),
			);
			await waitFor(() => expect(hasWarmedImage(warmedKey)).toBe(false));

			component.unmount();
			expect(warmed.controller.signal.aborted).toBe(true);

			download.resolve(new Blob([], { type: 'image/png' }));
			await new Promise((resolve) => setTimeout(resolve, 0));

			expect(createObjectURL).not.toHaveBeenCalled();
			expect(mediaClient.getImage).not.toHaveBeenCalled();
			createObjectURL.mockRestore();
		});
	});

	it('should add file attrs to src if contextId is passed', async () => {
		const response = Promise.resolve(new Blob());
		setup(response, {
			contextId: 'some-context-id',
		});

		await waitFor(() => expect(screen.queryByLabelText('Loading file...')).not.toBeInTheDocument());

		const imageElm = screen.getByTestId('media-viewer-image');
		expect(imageElm.getAttribute('src')).toBe(
			'mock result of URL.createObjectURL()#media-blob-url=true&id=some-id&contextId=some-context-id&collection=some-collection&clientId=',
		);
	});
});
