import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import type { MediaMetaDataContextItem, MetaDataContext } from '../../../interfaces';
import media, { styles } from '../../../nodes/media';

type MediaAttrs = { id?: string; type: string; collection?: string; url?: string };

const render = (attrs: MediaAttrs, context?: MetaDataContext, marks: object[] = []): string => {
	const node = defaultSchema.nodeFromJSON({
		type: 'media',
		attrs: { collection: 'c', ...attrs },
		marks,
	});
	return media({ node, attrs: node.attrs, marks: node.marks, context });
};

const withMeta = (id: string, item: MediaMetaDataContextItem): MetaDataContext => ({
	hydration: { mediaMetaData: { [id]: item } },
});

const item = (mediaType: MediaMetaDataContextItem['mediaType'], name = 'file.bin') => ({
	mediaType,
	mimeType: 'application/octet-stream',
	name,
	size: 10,
});

describe('media node serializer', () => {
	describe('without metadata', () => {
		it('should render a generic lozenge when there is no context', () => {
			const html = render({ id: 'm1', type: 'file' });

			expect(html).toContain('<div class="csg-media-lozenge-wrapper">');
			expect(html).toContain('src="cid:csg-icon-genericAttachment"');
			expect(html).toContain('<span class="csg-media-lozenge-text">Attached file</span>');
		});

		it('should render a generic lozenge when the context has no hydration', () => {
			expect(render({ id: 'm1', type: 'file' }, {})).toContain('csg-media-lozenge-wrapper');
			expect(render({ id: 'm1', type: 'file' }, { hydration: {} })).toContain(
				'csg-media-lozenge-wrapper',
			);
		});

		it('should render a generic lozenge when the metadata has no entry for the id', () => {
			const html = render({ id: 'm1', type: 'file' }, withMeta('other', item('image')));

			expect(html).toContain('csg-media-lozenge-wrapper');
			expect(html).toContain('Attached file');
		});

		it('should render a lozenge for an external image when external images are off', () => {
			const html = render({ type: 'external', url: 'https://example.com/a.png' });

			expect(html).toContain('csg-media-lozenge-wrapper');
		});
	});

	describe('external images', () => {
		it('should render the image from the url when external images are on', () => {
			const html = render(
				{ type: 'external', url: 'https://example.com/a.png' },
				{ renderExternalImages: true },
			);

			expect(html).toBe(
				'<div class="csg-media-wrapper"><img class="csg-media-img" src="https://example.com/a.png"/></div>',
			);
		});

		it('should render the external image even when metadata exists for its id', () => {
			const html = render(
				{ id: 'm1', type: 'external', url: 'https://example.com/a.png' },
				{ renderExternalImages: true, ...withMeta('m1', item('doc')) },
			);

			expect(html).toContain('src="cid:m1"');
		});

		it('should render a lozenge when there is no id and no url', () => {
			const html = render({ type: 'external' }, { renderExternalImages: true });

			expect(html).toContain('csg-media-lozenge-wrapper');
			expect(html).toContain('Attached file');
		});

		it('should not render external images for a file type when the flag is on', () => {
			const html = render({ id: 'm1', type: 'file' }, { renderExternalImages: true });

			expect(html).toContain('csg-media-lozenge-wrapper');
		});
	});

	describe('image metadata', () => {
		const context = withMeta('m1', item('image', 'photo.png'));

		it('should render the image with a content id source', () => {
			expect(render({ id: 'm1', type: 'file' }, context)).toBe(
				'<div class="csg-media-wrapper"><img class="csg-media-img" src="cid:m1"/></div>',
			);
		});

		it('should add border styles from the border mark', () => {
			const html = render({ id: 'm1', type: 'file' }, context, [
				{ type: 'border', attrs: { color: '#ff0000', size: 3 } },
			]);

			expect(html).toContain('border-color: #ff0000;');
			expect(html).toContain('border-width: 3px;');
			expect(html).toContain('border-style: solid;');
			expect(html).toContain('border-radius: 6px;');
		});

		it('should not add a style attribute without a border mark', () => {
			expect(render({ id: 'm1', type: 'file' }, context)).not.toContain('style=');
		});
	});

	describe('preview metadata', () => {
		it.each([
			['video', 'videoAttachment'],
			['doc', 'documentAttachment'],
		] as const)('should render a %s preview with the %s icon', (mediaType, icon) => {
			const html = render({ id: 'm1', type: 'file' }, withMeta('m1', item(mediaType, 'a.file')));

			expect(html).toContain('<div class="csg-media-preview-wrapper">');
			expect(html).toContain('<img class="csg-media-preview-img" src="cid:m1"/>');
			expect(html).toContain(`src="cid:csg-icon-${icon}"`);
			expect(html).toContain('<span class="csg-media-preview-text">a.file</span>');
		});

		it('should fall back to the default name when the file has no name', () => {
			const html = render({ id: 'm1', type: 'file' }, withMeta('m1', item('doc', '')));

			expect(html).toContain('csg-media-preview-text">Attached file</span>');
		});
	});

	describe('lozenge metadata', () => {
		it.each([
			['audio', 'audioAttachment'],
			['archive', 'archiveAttachment'],
			['unknown', 'genericAttachment'],
		] as const)('should render a %s lozenge with the %s icon', (mediaType, icon) => {
			const html = render({ id: 'm1', type: 'file' }, withMeta('m1', item(mediaType, 'x.dat')));

			expect(html).toContain('csg-media-lozenge-wrapper');
			expect(html).toContain(`src="cid:csg-icon-${icon}"`);
			expect(html).toContain('<span class="csg-media-lozenge-text">x.dat</span>');
		});

		it('should render the lozenge icon at 14 by 14 pixels', () => {
			const html = render({ id: 'm1', type: 'file' }, withMeta('m1', item('audio')));

			expect(html).toContain('width="14" height="14"');
		});

		it('should fall back to the default name when the file has no name', () => {
			const html = render({ id: 'm1', type: 'file' }, withMeta('m1', item('audio', '')));

			expect(html).toContain('csg-media-lozenge-text">Attached file</span>');
		});
	});

	it('should export styles that contain the media classes', () => {
		expect(styles).toContain('.csg-media-wrapper {');
		expect(styles).toContain('.csg-media-lozenge {');
		expect(styles).toContain('.csg-media-preview-wrapper {');
	});
});
