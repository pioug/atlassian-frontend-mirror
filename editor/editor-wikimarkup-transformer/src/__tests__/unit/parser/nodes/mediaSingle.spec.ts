import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../../../index';
import getMediaSingleNodeView from '../../../../parser/nodes/mediaSingle';

describe('wiki media parsing', () => {
	const transformer = new WikiMarkupTransformer();

	const context = {
		conversion: { mediaConversion: { 'report.pdf': { transform: 'file-id' } } },
		hydration: { media: { targetCollectionId: 'uploads' } },
	};

	it('clamps percentage width to the media container and preserves image metadata', () => {
		const single = getMediaSingleNodeView(schema, 'https://example.com/a.png', {
			width: '150%',
			alt: '"Chart"',
			href: '"https://example.com/docs"',
		});

		expect(single.attrs.width).toBe(100);
		expect(single.firstChild?.attrs).toMatchObject({
			alt: 'Chart',
			type: 'external',
			url: 'https://example.com/a.png',
		});
		expect(single.firstChild?.marks[0]?.attrs.href).toBe('https://example.com/docs');
	});

	it('uses pixel dimensions from a wiki image expression', () => {
		const single = transformer.parse('!report.pdf|width=72,height=36!', context).firstChild;

		expect(single?.type.name).toBe('mediaSingle');
		expect(single?.firstChild?.attrs).toMatchObject({ width: 72, height: 36, id: 'file-id' });
	});
});

it('leaves both dimensions unset when the media context supplies null defaults', () => {
	const media = getMediaSingleNodeView(
		defaultSchema,
		'preview.png',
		{},
		{
			defaults: { media: { width: null, height: null } },
		},
	).firstChild;

	expect(media?.attrs).toMatchObject({
		id: 'preview.png',
		type: 'file',
		width: null,
		height: null,
	});
});
