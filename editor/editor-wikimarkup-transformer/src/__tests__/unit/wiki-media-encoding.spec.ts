import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../encoder';
import { media } from '../../encoder/nodes/media';

describe('wiki attachment encoding', () => {
	it('encodes inline attachments using the conversion mapping', () => {
		const inline = schema.node('mediaInline', { type: 'file', id: 'report-id' });
		const paragraph = schema.node('paragraph', null, [inline]);
		const context = {
			conversion: { mediaConversion: { 'report-id': { transform: 'report.pdf' } } },
		};

		expect(encode(paragraph, context)).toBe('[^report.pdf]');
		expect(encode(paragraph)).toBe('[^report-id]');
	});

	it('gives the parent media width priority over the file dimensions', () => {
		const image = schema.node('media', {
			type: 'file',
			id: 'image',
			width: 450,
			height: 300,
			alt: 'Diagram',
		});
		const parent = schema.node('mediaSingle', { width: 60 }, [image]);

		expect(media(image, { parent })).toBe('!image|width=60%,alt="Diagram"!');
	});

	it('writes external media URLs as thumbnails without explicit dimensions', () => {
		const image = schema.node('media', { type: 'external', url: 'https://example.com/a.png' });

		expect(media(image)).toBe('!https://example.com/a.png|thumbnail!');
	});

	it('emits a file reference when the attachment is configured as non-embedded', () => {
		const node = schema.node('media', { type: 'file', id: 'doc-id' });
		const context = {
			conversion: { mediaConversion: { 'doc-id': { transform: 'notes.txt', embed: false } } },
		};

		expect(media(node, { context })).toBe('[^notes.txt]');
	});

	it('retains caption formatting next to grouped media', () => {
		const image = schema.node('media', { type: 'file', id: 'image' });
		const caption = schema.node('caption', null, [schema.text('Diagram', [schema.mark('em')])]);
		const mediaSingle = schema.node('mediaSingle', null, [image, caption]);

		expect(encode(mediaSingle)).toBe('!image|thumbnail!\n_Diagram_');
	});
});
