import React from 'react';

import { IntlProvider } from 'react-intl';

import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';
import type { ADFEntity } from '@atlaskit/adf-utils/types';
import ProviderFactory from '@atlaskit/editor-common/provider-factory/provider-factory';
import MediaInlineCard from '@atlaskit/media-card/loader';
import { MediaClientContext } from '@atlaskit/media-client-react/media-client-provider';
import type { FileIdentifier } from '@atlaskit/media-client/identifier';
import { fakeMediaClient } from '@atlaskit/media-test-helpers/fakeMediaClient';
import { passGate, failGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { render } from '@atlassian/testing-library/render';

import { ReactSerializer } from '../../../entry-points/serializer-default';
import { mediaIdentifierMap } from '../../../ui/MediaCard';
import MediaInline from '../../nodes/mediaInline';
import { mediaInlineWithAnnotation } from './__fixtures__/media-inline';

jest.mock('@atlaskit/media-card/loader', () => ({
	__esModule: true,
	default: jest.fn(() => null),
}));

const ANNOTATION_ID = 'fde624ce-7528-4100-a3e8-0bf15e2577c9';

describe('Renderer - ReactSerializer - MediaInline', () => {
	describe('mediaInline with Annotation', () => {
		const renderDocument = () => {
			const reactSerializer = new ReactSerializer({
				allowAnnotations: true,
			});
			const docFromSchema = schema.nodeFromJSON(mediaInlineWithAnnotation);

			return render(
				<IntlProvider locale="en">
					{reactSerializer.serializeFragment(docFromSchema.content)}
				</IntlProvider>,
			).container;
		};

		it('should only render span with annotation id', () => {
			const container = renderDocument();

			const annotation = container.querySelector(`#${ANNOTATION_ID}`);

			expect(annotation).not.toBeNull();
			expect(annotation?.tagName).toBe('SPAN');
			// Inline comments are not supported on mediaInline, so the mark only carries the
			// annotation id - no annotation data attributes, styling or event handling.
			expect(annotation?.getAttributeNames()).toEqual(['id']);
			expect(container.querySelectorAll('[data-mark-type="annotation"]')).toHaveLength(0);
		});
	});
});

describe('MediaInline gallery loading modes', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		mediaIdentifierMap.clear();
	});

	afterEach(() => {
		mediaIdentifierMap.clear();
	});

	it.each([false, true])(
		'uses each renderer document for a shared image (cached binary mode: %s)',
		(cachedBinary) => {
			passGate('platform_media_viewer_use_binary');
			const shared: FileIdentifier = {
				mediaItemType: 'file',
				id: 'shared',
				collectionName: 'test-collection',
				...(cachedBinary && { imageLoadMode: 'binary' }),
			};
			mediaIdentifierMap.set('shared', shared);
			const document = (marked: boolean): ADFEntity => ({
				type: 'doc',
				version: 1,
				content: [
					{
						type: 'mediaSingle',
						content: [
							{
								type: 'media',
								attrs: { type: 'file', id: 'shared', collection: 'test-collection' },
								...(marked && {
									marks: [{ type: 'dataConsumer', attrs: { sources: ['remix:image:image'] } }],
								}),
							},
						],
					},
				],
			});
			const markedDoc = document(true);
			const ordinaryDoc = document(false);
			const mediaClient = fakeMediaClient();
			jest.mocked(mediaClient.file.getCurrentState).mockReturnValue(new Promise(() => {}));
			const providers = new ProviderFactory();
			const card = (id: string, adDoc: ADFEntity) => (
				<MediaClientContext.Provider value={mediaClient}>
					<IntlProvider locale="en">
						<MediaInline
							id={id}
							type="file"
							collection="test-collection"
							providers={providers}
							rendererContext={{ adDoc }}
						/>
					</IntlProvider>
				</MediaClientContext.Provider>
			);
			const sharedGalleryItem = () =>
				jest
					.mocked(MediaInlineCard)
					.mock.lastCall?.[0].mediaViewerItems?.find(
						(item) => item.mediaItemType === 'file' && item.id === 'shared',
					);

			const marked = render(card('marked-inline', markedDoc));
			expect(sharedGalleryItem()).toEqual({ ...shared, imageLoadMode: 'binary' });

			render(card('ordinary-inline', ordinaryDoc));
			expect(sharedGalleryItem()).toEqual({ ...shared, imageLoadMode: undefined });

			marked.rerender(card('marked-inline', markedDoc));
			expect(sharedGalleryItem()).toEqual({ ...shared, imageLoadMode: 'binary' });
			expect(mediaIdentifierMap.get('shared')).toBe(shared);
			expect(shared.imageLoadMode).toBe(cachedBinary ? 'binary' : undefined);
		},
	);

	it.each([false, true])(
		'reads cached gallery modes with the binary gate enabled: %s',
		(enabled) => {
			(enabled ? passGate : failGate)('platform_media_viewer_use_binary');
			const generated: FileIdentifier = {
				mediaItemType: 'file',
				id: 'generated',
				collectionName: 'test-collection',
				imageLoadMode: 'binary',
			};
			const ordinary: FileIdentifier = {
				mediaItemType: 'file',
				id: 'ordinary',
				collectionName: 'test-collection',
			};
			mediaIdentifierMap.set('generated', generated);
			mediaIdentifierMap.set('ordinary', ordinary);
			const mediaClient = fakeMediaClient();
			jest.mocked(mediaClient.file.getCurrentState).mockReturnValue(new Promise(() => {}));
			const providers = new ProviderFactory();
			const card = () => (
				<MediaClientContext.Provider value={mediaClient}>
					<IntlProvider locale="en">
						<MediaInline
							id="inline"
							type="file"
							collection="test-collection"
							providers={providers}
						/>
					</IntlProvider>
				</MediaClientContext.Provider>
			);
			const expectedGenerated = enabled
				? generated
				: { mediaItemType: 'file', id: 'generated', collectionName: 'test-collection' };
			const view = render(card());
			expect(jest.mocked(MediaInlineCard).mock.lastCall?.[0].mediaViewerItems).toEqual([
				expectedGenerated,
				ordinary,
			]);

			view.rerender(card());

			expect(jest.mocked(MediaInlineCard).mock.lastCall?.[0].mediaViewerItems).toEqual([
				expectedGenerated,
				ordinary,
				{ mediaItemType: 'file', id: 'inline', collectionName: 'test-collection' },
			]);
			expect(mediaIdentifierMap.get('generated')).toBe(generated);
			expect(generated.imageLoadMode).toBe('binary');
		},
	);
});
