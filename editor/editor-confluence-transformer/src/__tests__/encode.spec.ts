import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import encode from '../encode';

describe('Confluence storage encoding', () => {
	it('writes Jira issue keys and server metadata as named macro parameters', () => {
		const issue = schema.nodes.confluenceJiraIssue.create({
			issueKey: 'EXAMPLE-1',
			macroId: 'issue-macro',
			schemaVersion: '1',
			server: 'Jira',
			serverId: 'server-id',
		});
		const doc = schema.nodes.doc.create(null, schema.nodes.paragraph.create(null, issue));
		expect(encode(doc, schema)).toBe(
			'<p><ac:structured-macro ac:name="jira" ac:schema-version="1" ac:macro-id="issue-macro">' +
				'<ac:parameter ac:name="key">EXAMPLE-1</ac:parameter><ac:parameter ac:name="server">Jira</ac:parameter>' +
				'<ac:parameter ac:name="serverId">server-id</ac:parameter></ac:structured-macro></p>',
		);
	});

	it('writes mention IDs without including the cached display name', () => {
		const mention = schema.nodes.mention.create({ id: 'alex-id', text: '@Alex' });
		const doc = schema.nodes.doc.create(null, schema.nodes.paragraph.create(null, mention));

		expect(encode(doc, schema)).toBe(
			'<p><fab:link><fab:mention atlassian-id="alex-id"/></fab:link></p>',
		);
	});

	it('serializes color marks as storage spans and preserves their text', () => {
		const paragraph = schema.nodes.paragraph.create(null, [
			schema.text('red', [schema.marks.textColor.create({ color: '#ff0000' })]),
			schema.text('blue', [schema.marks.backgroundColor.create({ color: '#0000ff' })]),
		]);
		const xml = new DOMParser().parseFromString(
			encode(schema.nodes.doc.create(null, paragraph), schema),
			'text/html',
		);
		const spans = xml.querySelectorAll('span');

		expect(spans).toHaveLength(2);
		// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
		expect(spans[0].style.color).toBe('rgb(255, 0, 0)');
		// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
		expect(spans[0].textContent).toBe('red');
		// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
		expect(spans[1].style.backgroundColor).toBe('rgb(0, 0, 255)');
		// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
		expect(spans[1].textContent).toBe('blue');
	});

	it('splits CDATA terminators without changing code text or its language alias', () => {
		const source = ']]>first]]>second]]>';
		const block = schema.nodes.codeBlock.create({ language: 'python' }, schema.text(source));
		const encoded = encode(schema.nodes.doc.create(null, block), schema);
		const xml = new DOMParser().parseFromString(
			'<root xmlns:ac="http://example.com/ac">' + encoded + '</root>',
			'application/xml',
		);

		// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
		expect(xml.getElementsByTagName('ac:parameter')[0].textContent).toBe('py');
		// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
		expect(xml.getElementsByTagName('ac:plain-text-body')[0].textContent).toBe(source);
	});
});
