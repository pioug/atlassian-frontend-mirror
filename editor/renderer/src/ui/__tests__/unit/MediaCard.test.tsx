import React from 'react';

import * as adfFilter from '@atlaskit/adf-utils/filter';
import type { ADFEntity } from '@atlaskit/adf-utils/types';
import CardAsync from '@atlaskit/media-card/cardLoader';
import { fakeMediaClient } from '@atlaskit/media-test-helpers/fakeMediaClient';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { passGate, failGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { render } from '@atlassian/testing-library/render';

import type { MediaCardProps } from '../../MediaCard';
import { MediaCardView, mediaIdentifierMap, getListOfIdentifiersFromDoc } from '../../MediaCard';

jest.mock('@atlaskit/media-card/cardLoader', () => ({
	...jest.requireActual('@atlaskit/media-card/cardLoader'),
	__esModule: true,
	default: jest.fn(() => null),
}));
jest.mock('@atlaskit/media-card/cardSync', () => ({
	...jest.requireActual('@atlaskit/media-card/cardSync'),
	__esModule: true,
	default: jest.fn(() => null),
}));
jest.mock('@atlaskit/media-card/cardLoading', () => ({
	...jest.requireActual('@atlaskit/media-card/cardLoading'),
	CardLoading: () => null,
}));
jest.mock('@atlaskit/media-card/cardError', () => ({
	...jest.requireActual('@atlaskit/media-card/cardError'),
	CardError: () => null,
}));

describe('MediaCard onError analytics', () => {
	let mockFireAnalyticsEvent: jest.Mock;

	beforeEach(() => {
		jest.clearAllMocks();
		mockFireAnalyticsEvent = jest.fn();
	});

	const createMediaCardProps = (overrides?: Partial<MediaCardProps>): MediaCardProps => ({
		id: 'test-id',
		type: 'file',
		collection: 'test-collection',
		...overrides,
	});

	describe('when synced block context is provided', () => {
		it('should include nestedUnder in analytics attributes when nestedUnder prop is provided', () => {
			const onError = jest.fn();
			const props = createMediaCardProps({ nestedUnder: 'bodiedSyncBlock', onError });
			const component = new MediaCardView({
				...props,
				fireAnalyticsEvent: mockFireAnalyticsEvent,
			});

			// Call the private onError method
			(component as any).onError('test-error-reason');

			expect(onError).toHaveBeenCalledWith('test-error-reason');
			expect(mockFireAnalyticsEvent).toHaveBeenCalledWith({
				action: 'errored',
				actionSubject: 'renderer',
				actionSubjectId: 'media',
				eventType: 'ui',
				attributes: {
					reason: 'test-error-reason',
					external: false,
					nestedUnder: 'bodiedSyncBlock',
				},
			});
		});

		it('should include nestedRendererType in analytics attributes when rendererContext.nestedRendererType is provided', () => {
			const props = createMediaCardProps({
				rendererContext: {
					nestedRendererType: 'syncedBlock',
				} as any,
			});
			const component = new MediaCardView({
				...props,
				fireAnalyticsEvent: mockFireAnalyticsEvent,
			});

			(component as any).onError('test-error-reason');

			expect(mockFireAnalyticsEvent).toHaveBeenCalledWith({
				action: 'errored',
				actionSubject: 'renderer',
				actionSubjectId: 'media',
				eventType: 'ui',
				attributes: {
					reason: 'test-error-reason',
					external: false,
					nestedRendererType: 'syncedBlock',
				},
			});
		});

		it('should include both nestedUnder and nestedRendererType when both are provided', () => {
			const props = createMediaCardProps({
				nestedUnder: 'bodiedSyncBlock',
				rendererContext: {
					nestedRendererType: 'syncedBlock',
				} as any,
			});
			const component = new MediaCardView({
				...props,
				fireAnalyticsEvent: mockFireAnalyticsEvent,
			});

			(component as any).onError('test-error-reason');

			expect(mockFireAnalyticsEvent).toHaveBeenCalledWith({
				action: 'errored',
				actionSubject: 'renderer',
				actionSubjectId: 'media',
				eventType: 'ui',
				attributes: {
					reason: 'test-error-reason',
					external: false,
					nestedUnder: 'bodiedSyncBlock',
					nestedRendererType: 'syncedBlock',
				},
			});
		});
	});
});

describe('saved Remix media identifiers', () => {
	it.each([true, false])(
		'rebuilds loading modes from saved ADF after reload (gate enabled: %s)',
		(enabled) => {
			(enabled ? passGate : failGate)('platform_media_viewer_use_binary');
			const saved = JSON.stringify({
				type: 'doc',
				version: 1,
				content: [
					{
						type: 'mediaSingle',
						content: [
							{
								type: 'media',
								attrs: { type: 'file', id: 'generated' },
								marks: [
									{
										type: 'dataConsumer',
										attrs: { sources: ['another-source', 'remix:image:image'] },
									},
								],
							},
						],
					},
					{
						type: 'mediaSingle',
						content: [{ type: 'media', attrs: { type: 'file', id: 'ordinary' } }],
					},
				],
			});

			expect(getListOfIdentifiersFromDoc(JSON.parse(saved))).toEqual([
				{ mediaItemType: 'file', id: 'generated', ...(enabled && { imageLoadMode: 'binary' }) },
				{ mediaItemType: 'file', id: 'ordinary' },
			]);
		},
	);

	it('derives the loading mode for the card identifier used by opening and preloading', () => {
		passGate('platform_media_viewer_use_binary');
		render(
			<MediaCardView
				id="generated"
				type="file"
				dataConsumerSource="remix:image:image"
				mediaClient={{ mediaClientConfig: {} } as any}
			/>,
		);

		expect(jest.mocked(CardAsync).mock.lastCall?.[0].identifier).toEqual(
			expect.objectContaining({ id: 'generated', imageLoadMode: 'binary' }),
		);
	});
});

describe('unmarked duplicate opening and preloading', () => {
	const mediaNode = (id: string, source?: string, collection = 'test-collection'): ADFEntity => ({
		type: 'mediaSingle',
		content: [
			{
				type: 'media',
				attrs: { type: 'file', id, collection },
				...(source && {
					marks: [{ type: 'dataConsumer', attrs: { sources: [source] } }],
				}),
			},
		],
	});
	const document = (content: ADFEntity[]): ADFEntity => ({ type: 'doc', version: 1, content });
	const mediaClient = fakeMediaClient();
	const card = (doc?: ADFEntity, id = 'generated') => (
		<MediaCardView
			id={id}
			type="file"
			collection="test-collection"
			occurrenceKey="unmarked-occurrence"
			rendererContext={{ adDoc: doc }}
			mediaClient={mediaClient}
		/>
	);

	beforeEach(() => {
		jest.clearAllMocks();
		mediaIdentifierMap.clear();
		jest.mocked(mediaClient.file.getCurrentState).mockReturnValue(new Promise(() => {}));
	});

	describe('per-document loading-mode cache', () => {
		let filterSpy: jest.SpyInstance;

		beforeEach(() => {
			filterSpy = jest.spyOn(adfFilter, 'filter');
		});

		afterEach(() => {
			filterSpy.mockRestore();
		});

		it.each([false, true])(
			'avoids repeated traversal when renderers interleave (gate enabled: %s)',
			(enabled) => {
				(enabled ? passGate : failGate)('platform_media_viewer_use_binary');
				const pageDoc = document([mediaNode('page-image', 'remix:image:image')]);
				const commentDoc = document([mediaNode('comment-image')]);
				const page = render(card(pageDoc, 'page-image'));
				const comment = render(card(commentDoc, 'comment-image'));
				filterSpy.mockClear();

				page.rerender(card(pageDoc, 'page-image'));
				expect(jest.mocked(CardAsync).mock.lastCall?.[0].identifier).toEqual(
					expect.objectContaining({
						id: 'page-image',
						imageLoadMode: enabled ? 'binary' : undefined,
					}),
				);
				comment.rerender(card(commentDoc, 'comment-image'));
				expect(jest.mocked(CardAsync).mock.lastCall?.[0].identifier).toEqual(
					expect.objectContaining({ id: 'comment-image', imageLoadMode: undefined }),
				);
				page.rerender(card(pageDoc, 'page-image'));

				expect(filterSpy).not.toHaveBeenCalled();
			},
		);

		it('traverses a replacement document once without evicting the other renderer', () => {
			passGate('platform_media_viewer_use_binary');
			const pageDoc = document([mediaNode('page-image', 'remix:image:image')]);
			const commentDoc = document([mediaNode('comment-image')]);
			const page = render(card(pageDoc, 'page-image'));
			const comment = render(card(commentDoc, 'comment-image'));
			filterSpy.mockClear();

			const updatedDoc = document([mediaNode('page-image')]);
			page.rerender(card(updatedDoc, 'page-image'));
			expect(jest.mocked(CardAsync).mock.lastCall?.[0].identifier).toEqual(
				expect.objectContaining({ id: 'page-image', imageLoadMode: undefined }),
			);
			expect(filterSpy).toHaveBeenCalledTimes(1);
			expect(filterSpy).toHaveBeenCalledWith(updatedDoc, expect.any(Function));

			comment.rerender(card(commentDoc, 'comment-image'));
			page.rerender(card(updatedDoc, 'page-image'));
			page.rerender(card(pageDoc, 'page-image'));

			expect(filterSpy).toHaveBeenCalledTimes(1);
			expect(jest.mocked(CardAsync).mock.lastCall?.[0].identifier).toEqual(
				expect.objectContaining({ id: 'page-image', imageLoadMode: 'binary' }),
			);
		});
	});

	describe.each([false, true])('binary gate enabled: %s', (enabled) => {
		it.each([false, true])(
			'resolves the unmarked card before the gallery is populated (marked first: %s)',
			(markedFirst) => {
				(enabled ? passGate : failGate)('platform_media_viewer_use_binary');
				const marked = mediaNode('generated', 'remix:image:image');
				const unmarked = mediaNode('generated');
				const doc = document(markedFirst ? [marked, unmarked] : [unmarked, marked]);

				render(card(doc));

				expect(jest.mocked(CardAsync).mock.calls[0]?.[0].identifier).toEqual({
					mediaItemType: 'file',
					id: 'generated',
					collectionName: 'test-collection',
					occurrenceKey: 'unmarked-occurrence',
					imageLoadMode: enabled ? 'binary' : undefined,
				});
			},
		);
	});

	it('retains ordinary upload behavior in a mixed document', () => {
		passGate('platform_media_viewer_use_binary');
		render(
			card(
				document([mediaNode('generated', 'remix:image:image'), mediaNode('ordinary')]),
				'ordinary',
			),
		);

		expect(jest.mocked(CardAsync).mock.calls[0]?.[0].identifier).toEqual(
			expect.objectContaining({ id: 'ordinary', imageLoadMode: undefined }),
		);
	});

	it.each([undefined, 'another-collection'])(
		'registers by ID with the binary gate off when the ADF collection is %s',
		(collection) => {
			failGate('platform_media_viewer_use_binary');
			const doc = document([
				{
					type: 'mediaSingle',
					content: [
						{
							type: 'media',
							attrs: {
								type: 'file',
								id: 'generated',
								...(collection !== undefined && { collection }),
							},
						},
					],
				},
				mediaNode('other'),
			]);
			const view = render(card(doc));
			const expected = {
				mediaItemType: 'file',
				id: 'generated',
				collectionName: 'test-collection',
			};

			expect(Array.from(mediaIdentifierMap.values())).toEqual([expected]);

			view.rerender(card(doc));

			expect(jest.mocked(CardAsync).mock.lastCall?.[0].mediaViewerItems).toEqual([expected]);
		},
	);

	it('does not inherit a marker from the same ID in a different collection', () => {
		passGate('platform_media_viewer_use_binary');
		render(
			card(
				document([
					mediaNode('generated', 'remix:image:image', 'another-collection'),
					mediaNode('generated'),
				]),
			),
		);

		expect(jest.mocked(CardAsync).mock.calls[0]?.[0].identifier).toEqual(
			expect.objectContaining({ id: 'generated', imageLoadMode: undefined }),
		);
		expect(mediaIdentifierMap.get('generated')).toEqual({
			mediaItemType: 'file',
			id: 'generated',
			collectionName: 'test-collection',
		});
	});

	it('does not inherit eligibility from another renderer gallery cache', () => {
		passGate('platform_media_viewer_use_binary');
		mediaIdentifierMap.set('generated', {
			mediaItemType: 'file',
			id: 'generated',
			imageLoadMode: 'binary',
		});
		render(card());

		expect(jest.mocked(CardAsync).mock.calls[0]?.[0].identifier).toEqual(
			expect.objectContaining({ id: 'generated', imageLoadMode: undefined }),
		);
	});

	describe.each([false, true])('gallery updates with the binary gate enabled: %s', (enabled) => {
		it.each([false, true])(
			'keeps clicked, preloaded and gallery modes consistent after metadata changes (initially marked: %s)',
			(initiallyMarked) => {
				(enabled ? passGate : failGate)('platform_media_viewer_use_binary');
				const externalUrl = 'https://example.com/image.png';
				const savedDocument = (marked: boolean) =>
					document([
						mediaNode('generated'),
						...(marked ? [mediaNode('generated', 'remix:image:image')] : []),
						mediaNode('ordinary'),
						{
							type: 'mediaSingle',
							content: [{ type: 'media', attrs: { type: 'external', url: externalUrl } }],
						},
					]);
				const cards = (doc: ADFEntity) => (
					<>
						{card(doc)}
						{card(doc, 'ordinary')}
						<MediaCardView
							type="external"
							url={externalUrl}
							mediaClient={mediaClient}
							rendererContext={{ adDoc: doc }}
						/>
					</>
				);
				const view = render(cards(savedDocument(initiallyMarked)));
				jest.mocked(CardAsync).mockClear();

				view.rerender(cards(savedDocument(!initiallyMarked)));

				const imageLoadMode = enabled && !initiallyMarked ? 'binary' : undefined;
				const calls = jest.mocked(CardAsync).mock.calls.map(([props]) => props);
				expect(calls).toHaveLength(3);
				expect(calls[0]?.identifier).toEqual(
					expect.objectContaining({ id: 'generated', imageLoadMode }),
				);
				expect(calls[1]?.identifier).toEqual(
					expect.objectContaining({ id: 'ordinary', imageLoadMode: undefined }),
				);
				calls.forEach(({ mediaViewerItems }) => {
					expect(mediaViewerItems).toHaveLength(3);
					expect(mediaViewerItems).toEqual(
						expect.arrayContaining([
							{
								mediaItemType: 'file',
								id: 'generated',
								collectionName: 'test-collection',
								...(imageLoadMode && { imageLoadMode }),
							},
							{ mediaItemType: 'file', id: 'ordinary', collectionName: 'test-collection' },
							{ mediaItemType: 'external-image', dataURI: externalUrl, name: externalUrl },
						]),
					);
				});
			},
		);
	});

	it('does not retain a cached binary mode when the gate is off', () => {
		failGate('platform_media_viewer_use_binary');
		mediaIdentifierMap.set('generated', {
			mediaItemType: 'file',
			id: 'generated',
			collectionName: 'test-collection',
			imageLoadMode: 'binary',
		});

		render(card(document([mediaNode('generated', 'remix:image:image')])));

		expect(jest.mocked(CardAsync).mock.lastCall?.[0].mediaViewerItems).toEqual([
			{ mediaItemType: 'file', id: 'generated', collectionName: 'test-collection' },
		]);
	});

	it('preserves gallery modes belonging to another document and collection', () => {
		passGate('platform_media_viewer_use_binary');
		const foreign = {
			mediaItemType: 'file' as const,
			id: 'foreign',
			collectionName: 'another-collection',
			imageLoadMode: 'binary' as const,
		};
		mediaIdentifierMap.set('foreign', foreign);

		render(card(document([mediaNode('ordinary')]), 'ordinary'));

		expect(jest.mocked(CardAsync).mock.lastCall?.[0].mediaViewerItems?.[0]).toBe(foreign);
		expect(mediaIdentifierMap.get('foreign')).toBe(foreign);
	});
});

describe('MediaCard mediaIdentifierMap document order', () => {
	const fileMediaNode = (id: string) => ({
		type: 'mediaSingle',
		attrs: { layout: 'center' },
		content: [{ type: 'media', attrs: { id, type: 'file', collection: 'test-collection' } }],
	});

	const externalMediaNode = (url: string) => ({
		type: 'mediaSingle',
		attrs: { layout: 'center' },
		content: [{ type: 'media', attrs: { url, type: 'external' } }],
	});

	const adDoc = (content: unknown[]) => ({ type: 'doc', version: 1, content }) as any;

	// Drives the module-private `restoreDocumentOrder` through the lifecycle hook that
	// calls it, which is how a remounting card reaches it in the renderer.
	const mountCardForId = async (id: string, doc: unknown) => {
		const component = new MediaCardView({
			id,
			type: 'file',
			collection: 'test-collection',
			rendererContext: { adDoc: doc } as any,
		} as MediaCardProps);

		await component.componentDidMount();
	};

	beforeEach(() => {
		mediaIdentifierMap.clear();
	});

	it.each([false, true])(
		'keeps a marked duplicate in the viewer gallery (marked first: %s)',
		async (markedFirst) => {
			passGate('platform_media_viewer_use_binary');
			const marked = fileMediaNode('generated');
			const markedMedia = {
				...marked.content[0],
				marks: [{ type: 'dataConsumer', attrs: { sources: ['remix:image:sketch'] } }],
			};
			const generated = { ...marked, content: [markedMedia] };
			const ordinaryCopy = fileMediaNode('generated');
			const copies = markedFirst ? [generated, ordinaryCopy] : [ordinaryCopy, generated];
			const doc = JSON.parse(JSON.stringify(adDoc([...copies, fileMediaNode('ordinary')])));

			await mountCardForId('generated', doc);
			await mountCardForId('ordinary', doc);

			expect(Array.from(mediaIdentifierMap.values())).toEqual([
				{
					mediaItemType: 'file',
					id: 'generated',
					collectionName: 'test-collection',
					imageLoadMode: 'binary',
				},
				{ mediaItemType: 'file', id: 'ordinary', collectionName: 'test-collection' },
			]);
		},
	);

	it('leaves the map alone when its entries are already in document order', async () => {
		mockExpEnabled('cc_comments_media_viewer_sidebar');
		const doc = adDoc([fileMediaNode('file-a'), fileMediaNode('file-b')]);

		await mountCardForId('file-a', doc);
		await mountCardForId('file-b', doc);

		expect(Array.from(mediaIdentifierMap.keys())).toEqual(['file-a', 'file-b']);
	});

	it('restores document order when a card mounts after a card later in the document', async () => {
		mockExpEnabled('cc_comments_media_viewer_sidebar');
		const doc = adDoc([fileMediaNode('file-a'), fileMediaNode('file-b'), fileMediaNode('file-c')]);

		// `file-b` mounts first (it was on screen), so a plain Map would keep it first.
		await mountCardForId('file-b', doc);
		expect(Array.from(mediaIdentifierMap.keys())).toEqual(['file-b']);

		await mountCardForId('file-a', doc);

		expect(Array.from(mediaIdentifierMap.keys())).toEqual(['file-a', 'file-b']);
	});

	it('keys external images by their data URI and keeps them in document order', async () => {
		mockExpEnabled('cc_comments_media_viewer_sidebar');
		const dataURI = 'https://example.com/cat.png';
		const doc = adDoc([externalMediaNode(dataURI), fileMediaNode('file-a')]);

		await mountCardForId('file-a', doc);

		expect(Array.from(mediaIdentifierMap.keys())).toEqual([dataURI, 'file-a']);
	});

	// `mediaIdentifierMap` is one map shared by every `<Renderer>` on the page — other renderer
	// instances (an include, an excerpt, a comment body) can add their own entries to it. Those
	// aren't part of this document, so this renderer has no ordering info for them; it must leave
	// them alone rather than reorder or drop them.
	it('keeps entries from other renderer instances after this document, in their existing order', async () => {
		mockExpEnabled('cc_comments_media_viewer_sidebar');
		mediaIdentifierMap.set('foreign-1', { mediaItemType: 'file', id: 'foreign-1' } as any);
		mediaIdentifierMap.set('foreign-2', { mediaItemType: 'file', id: 'foreign-2' } as any);

		const doc = adDoc([fileMediaNode('file-a'), fileMediaNode('file-b')]);
		await mountCardForId('file-b', doc);
		await mountCardForId('file-a', doc);

		expect(Array.from(mediaIdentifierMap.keys())).toEqual([
			'file-a',
			'file-b',
			'foreign-1',
			'foreign-2',
		]);
	});

	it('preserves each entry against its key while reordering', async () => {
		mockExpEnabled('cc_comments_media_viewer_sidebar');
		const doc = adDoc([fileMediaNode('file-a'), fileMediaNode('file-b')]);

		await mountCardForId('file-b', doc);
		await mountCardForId('file-a', doc);

		expect(mediaIdentifierMap.get('file-a')).toEqual(
			expect.objectContaining({ mediaItemType: 'file', id: 'file-a' }),
		);
		expect(mediaIdentifierMap.get('file-b')).toEqual(
			expect.objectContaining({ mediaItemType: 'file', id: 'file-b' }),
		);
	});

	// `mediaIdentifierMap` feeds `mediaViewerItems`, which the Media Viewer indexes to pick
	// prev/next. With the experiment off a consumer who opted into nothing must keep the
	// historical mount-order list, unchanged by this feature — `restoreDocumentOrder` is never
	// called, so a pre-existing foreign entry is left alone too.
	it('leaves insertion order untouched when the experiment is off', async () => {
		mockExpDisabled('cc_comments_media_viewer_sidebar');
		mediaIdentifierMap.set('foreign-1', { mediaItemType: 'file', id: 'foreign-1' } as any);
		const doc = adDoc([fileMediaNode('file-a'), fileMediaNode('file-b'), fileMediaNode('file-c')]);

		await mountCardForId('file-b', doc);
		await mountCardForId('file-a', doc);

		// Mount order, not document order: `file-b` mounted first and stays first.
		expect(Array.from(mediaIdentifierMap.keys())).toEqual(['foreign-1', 'file-b', 'file-a']);
	});
});

describe('MediaCard getMediaViewerPosition', () => {
	const mediaClient = { mediaClientConfig: {} } as any;

	const cardProps = (overrides: Partial<MediaCardProps>): MediaCardProps => ({
		id: 'test-id',
		type: 'file',
		collection: 'test-collection',
		...overrides,
	});

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it.each([
		['file media', { type: 'file' }],
		['external images', { type: 'external', url: 'https://example.com/cat.png' }],
	] as const)(
		'gives the %s card the position one before startPos, or undefined without a startPos',
		(_, overrides) => {
			render(
				<MediaCardView {...cardProps({ ...overrides, startPos: 5 })} mediaClient={mediaClient} />,
			);
			expect(jest.mocked(CardAsync).mock.lastCall?.[0].getMediaViewerPosition?.()).toBe(4);

			render(
				<MediaCardView
					{...cardProps({ ...overrides, startPos: undefined })}
					mediaClient={mediaClient}
				/>,
			);
			expect(jest.mocked(CardAsync).mock.lastCall?.[0].getMediaViewerPosition?.()).toBeUndefined();
		},
	);
});
