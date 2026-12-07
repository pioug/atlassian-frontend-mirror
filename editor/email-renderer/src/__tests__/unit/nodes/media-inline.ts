import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import type { MediaMetaDataContextItem, MetaDataContext } from '../../../interfaces';
import mediaInline, { styles } from '../../../nodes/media-inline';

type Attrs = {
	alt?: string;
	height?: number;
	id?: string;
	type?: string;
	width?: number;
};

const heading = (level: number): PMNode =>
	defaultSchema.nodeFromJSON({ type: 'heading', attrs: { level } });

const render = (
	attrs: Attrs,
	context?: MetaDataContext,
	parent?: PMNode,
	marks: object[] = [],
): string => {
	const node = defaultSchema.nodeFromJSON({
		type: 'mediaInline',
		attrs: { collection: 'c', id: 'm1', ...attrs },
		marks,
	});
	return mediaInline({ node, attrs: node.attrs, marks: node.marks, context, parent });
};

const withMeta = (item: MediaMetaDataContextItem): MetaDataContext => ({
	hydration: { mediaMetaData: { m1: item } },
});

describe('media-inline node serializer', () => {
	describe('lozenge', () => {
		it('should render a generic lozenge without metadata', () => {
			const html = render({ type: 'file' });

			expect(html.startsWith('<span class="csg-mediaInline-lozenge-wrapper">')).toBe(true);
			expect(html).toContain('src="cid:csg-icon-genericAttachment"');
			expect(html).toContain('<span class="csg-mediaInline-lozenge-text">Attached file</span>');
			expect(html).toContain('width="14" height="14"');
		});

		it('should render a lozenge when the type is missing', () => {
			expect(render({ type: undefined })).toContain('csg-mediaInline-lozenge-wrapper');
		});

		it.each([
			['doc', 'documentAttachment'],
			['video', 'videoAttachment'],
			['audio', 'audioAttachment'],
			['archive', 'archiveAttachment'],
			['unknown', 'genericAttachment'],
			['image', 'genericAttachment'],
		] as const)('should use the icon for %s metadata (%s)', (mediaType, icon) => {
			const html = render(
				{ type: 'file' },
				withMeta({ mediaType, mimeType: 'x/y', name: 'report.dat', size: 1 }),
			);

			expect(html).toContain(`src="cid:csg-icon-${icon}"`);
			expect(html).toContain('csg-mediaInline-lozenge-text">report.dat</span>');
		});

		it('should fall back to the default name when the metadata has no name', () => {
			const html = render(
				{ type: 'file' },
				withMeta({ mediaType: 'doc', mimeType: 'x/y', name: '', size: 1 }),
			);

			expect(html).toContain('csg-mediaInline-lozenge-text">Attached file</span>');
		});
	});

	describe('inline image', () => {
		it('should render an image of the paragraph size when there is no width or height', () => {
			const html = render({ type: 'image' });

			expect(html).toContain('<img src="cid:m1" width="20" height="20"/>');
			expect(html).toContain('style="height: 20px; width: 20px; transform: translateY(5px);"');
			expect(html).toContain('class="csg-mediaInline-inline-image-wrapper"');
		});

		it('should scale the width by the aspect ratio', () => {
			const html = render({ type: 'image', width: 200, height: 100 });

			expect(html).toContain('<img src="cid:m1" width="40" height="20"/>');
			expect(html).toContain('width: 40px;');
		});

		it('should round the scaled width', () => {
			const html = render({ type: 'image', width: 100, height: 30 });

			expect(html).toContain('width="67" height="20"');
		});

		it('should use the height size when only one dimension is known', () => {
			expect(render({ type: 'image', width: 100 })).toContain('width="20" height="20"');
			expect(render({ type: 'image', height: 100 })).toContain('width="20" height="20"');
		});

		it('should add the alt text when there is alt text', () => {
			expect(render({ type: 'image', alt: 'A cat' })).toContain(
				'<img src="cid:m1" width="20" height="20" alt="A cat"/>',
			);
			expect(render({ type: 'image' })).not.toContain('alt=');
		});

		it.each([
			[1, 29, 4],
			[2, 24, 4],
			[3, 20, 4],
			[4, 16, 3],
			[5, 14, 2],
			[6, 12, 2],
		])('should size the image for a heading of level %i', (level, size, shift) => {
			const html = render({ type: 'image' }, undefined, heading(level));

			expect(html).toContain(`<img src="cid:m1" width="${size}" height="${size}"/>`);
			expect(html).toContain(`transform: translateY(${shift}px);`);
		});

		it('should use the paragraph size for a heading with an unknown level', () => {
			expect(render({ type: 'image' }, undefined, heading(9))).toContain('height="20"');
		});

		it('should use the paragraph size for a paragraph parent', () => {
			const paragraph = defaultSchema.nodeFromJSON({ type: 'paragraph' });

			expect(render({ type: 'image' }, undefined, paragraph)).toContain('height="20"');
		});

		it('should render a lozenge instead of an image when there is no id', () => {
			const html = render({ type: 'image', id: '' });

			expect(html).toContain('csg-mediaInline-lozenge-wrapper');
			expect(html).not.toContain('inline-image-wrapper');
		});

		it('should render the lozenge from metadata when an image has no id', () => {
			const html = render(
				{ type: 'image', id: '' },
				{
					hydration: {
						mediaMetaData: {
							'': { mediaType: 'video', mimeType: 'x/y', name: 'clip.mp4', size: 1 },
						},
					},
				},
			);

			expect(html).toContain('src="cid:csg-icon-videoAttachment"');
			expect(html).toContain('clip.mp4');
		});

		it('should apply the marks of the node around the image wrapper', () => {
			const html = render({ type: 'image' }, undefined, undefined, [
				{ type: 'link', attrs: { href: 'https://example.com/a' } },
			]);

			expect(html.startsWith('<a href="https://example.com/a" class="csg-mark-link">')).toBe(true);
			expect(html.endsWith('</span></a>')).toBe(true);
		});
	});

	it('should export styles that contain the media inline classes', () => {
		expect(styles).toContain('.csg-mediaInline-lozenge-wrapper {');
		expect(styles).toContain('.csg-mediaInline-inline-image-wrapper {');
	});
});
