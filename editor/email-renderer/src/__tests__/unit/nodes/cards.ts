import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import type { MetaDataContext } from '../../../interfaces';
import blockCard, { styles as blockCardStyles } from '../../../nodes/block-card';
import inlineCard, { styles as inlineCardStyles } from '../../../nodes/inline-card';

describe('inline-card node serializer', () => {
	const nodeWithUrl = (type: 'inlineCard' | 'embedCard', url: string) =>
		defaultSchema.nodeFromJSON({
			type,
			attrs: type === 'embedCard' ? { url, layout: 'wide' } : { url },
		});

	const data = {
		'@type': 'Document',
		generator: { '@type': 'Application', name: 'Drive' },
		name: 'Quarterly plan',
		summary: 'A summary',
		url: 'https://example.com/doc',
	};

	it('should render a link with the url as text for a card with a url', () => {
		const node = nodeWithUrl('inlineCard', 'https://example.com/a');
		const html = inlineCard({ node, attrs: node.attrs, marks: node.marks });

		expect(html).toContain('<a href="https://example.com/a" class="csg-inlineCard-link">');
		expect(html).toContain('<span class="csg-inlineCard">&nbsp;https://example.com/a&nbsp;</span>');
		expect(html).toContain('<font color="#0052CC" class="csg-inlineCard-link">');
	});

	it('should render the data name as text and the data url as link for a card with data', () => {
		const node = nodeWithUrl('inlineCard', 'https://example.com/a');
		const html = inlineCard({ node, attrs: { data }, marks: node.marks });

		expect(html).toContain('<a href="https://example.com/doc" class="csg-inlineCard-link">');
		expect(html).toContain('&nbsp;Quarterly plan&nbsp;');
		expect(html).not.toContain('https://example.com/a');
	});

	it('should render no link when the data has no url', () => {
		const node = nodeWithUrl('inlineCard', 'https://example.com/a');
		const html = inlineCard({
			node,
			attrs: { data: { ...data, url: '' } },
			marks: node.marks,
		});

		expect(html.startsWith('<font')).toBe(true);
		expect(html).not.toContain('<a ');
		expect(html).toContain('&nbsp;Quarterly plan&nbsp;');
	});

	it('should render the same output for an embed card', () => {
		const inline = nodeWithUrl('inlineCard', 'https://example.com/a');
		const embed = nodeWithUrl('embedCard', 'https://example.com/a');

		expect(inlineCard({ node: embed, attrs: embed.attrs, marks: embed.marks })).toBe(
			inlineCard({ node: inline, attrs: inline.attrs, marks: inline.marks }),
		);
	});

	it('should ignore the inline card conversion in the context', () => {
		// Current behaviour: the serializer does not read context.conversion
		const node = nodeWithUrl('inlineCard', 'https://example.com/a');
		const context: MetaDataContext = {
			conversion: { inlineCardConversion: { 'https://example.com/a': 'Converted title' } },
		};
		const html = inlineCard({ node, attrs: node.attrs, marks: node.marks, context });

		expect(html).not.toContain('Converted title');
		expect(html).toContain('&nbsp;https://example.com/a&nbsp;');
	});

	it('should export styles that contain the inline card classes', () => {
		expect(inlineCardStyles).toContain('.csg-inlineCard {');
		expect(inlineCardStyles).toContain('.csg-inlineCard-link {');
	});
});

describe('block-card node serializer', () => {
	const data = {
		'@type': 'Document',
		generator: { '@type': 'Application', name: 'Drive' },
		name: 'Quarterly plan',
		summary: 'A short summary',
		url: 'https://example.com/doc',
	};

	const urlNode = defaultSchema.nodeFromJSON({
		type: 'blockCard',
		attrs: { url: 'https://example.com/a' },
	});

	describe('with url', () => {
		it('should link to the url and show the url as title when there is no text', () => {
			const html = blockCard({ node: urlNode, attrs: urlNode.attrs, marks: urlNode.marks });

			expect(html.startsWith('<a href="https://example.com/a" class="csg-blockCard-link">')).toBe(
				true,
			);
			expect(html).toContain(
				'<div class="csg-blockCard-block csg-blockCard-headingUrl">https://example.com/a</div>',
			);
			expect(html).toContain('class="csg-blockCard-outerTd"');
		});

		it('should show the inner text as title when there is text', () => {
			const html = blockCard({
				node: urlNode,
				attrs: urlNode.attrs,
				marks: urlNode.marks,
				text: 'Card title',
			});

			expect(html).toContain('csg-blockCard-headingUrl">Card title</div>');
		});

		it('should not render a link when there is no url', () => {
			const html = blockCard({
				node: urlNode,
				attrs: {},
				marks: urlNode.marks,
				text: 'Card title',
			});

			expect(html.startsWith('<table')).toBe(true);
			expect(html).not.toContain('<a ');
			expect(html).toContain('Card title');
		});
	});

	describe('with data', () => {
		it('should render the generator name, the name and the summary', () => {
			const html = blockCard({ node: urlNode, attrs: { data }, marks: urlNode.marks });

			expect(html).toContain('<td style="" class="csg-blockCard-cardHeaderTd">Drive</td>');
			expect(html).toContain('<div class="csg-blockCard-headingData">Quarterly plan</div>');
			expect(html).toContain(
				'<div class="csg-blockCard-contentTextWithData">A short summary</div>',
			);
		});

		it('should link to the data url', () => {
			const html = blockCard({ node: urlNode, attrs: { data }, marks: urlNode.marks });

			expect(html.startsWith('<a href="https://example.com/doc" class="csg-blockCard-link">')).toBe(
				true,
			);
			expect(html.endsWith('</a>')).toBe(true);
		});

		it('should not render a link when the data has no url', () => {
			const html = blockCard({
				node: urlNode,
				attrs: { data: { ...data, url: '' } },
				marks: urlNode.marks,
			});

			expect(html.startsWith('<table')).toBe(true);
			expect(html).not.toContain('<a ');
			expect(html).toContain('Quarterly plan');
		});

		it('should prefer data over the url', () => {
			const html = blockCard({
				node: urlNode,
				attrs: { url: 'https://example.com/a', data },
				marks: urlNode.marks,
			});

			expect(html).toContain('https://example.com/doc');
			expect(html).not.toContain('csg-blockCard-headingUrl">');
		});
	});

	it('should export styles that contain the block card classes', () => {
		expect(blockCardStyles).toContain('.csg-blockCard-outerTd');
		expect(blockCardStyles).toContain('.csg-blockCard-link {');
		expect(blockCardStyles).toContain('.csg-blockCard-headingUrl {');
	});
});
