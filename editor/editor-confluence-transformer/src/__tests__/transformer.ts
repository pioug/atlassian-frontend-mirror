import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { JSONTransformer } from '@atlaskit/editor-json-transformer/JSONTransformer-2';
import type { JSONDocNode } from '@atlaskit/editor-json-transformer/types';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import {
	doc,
	blockquote,
	code_block,
	mediaGroup,
	mediaSingle,
	media,
	caption,
} from '@atlaskit/editor-test-helpers/doc-builder';

import { ConfluenceTransformer } from '..';

const transformer = new JSONTransformer();
const toJSON = (node: PMNode) => transformer.encode(node);

describe('Confluence Transformer', () => {
	const confluenceTransformer = new ConfluenceTransformer(defaultSchema);
	it('maps Confluence date, placeholder, and emoji attributes in both directions', () => {
		const html =
			'<p><time datetime="2024-02-29"/><ac:placeholder>Choose a date</ac:placeholder>' +
			'<ac:emoticon ac:name="smile" ac:emoji-id="1f642" ac:emoji-shortname=":slight_smile:" ac:emoji-fallback="🙂"/></p>';
		const parsed = confluenceTransformer.parse(html);
		const paragraph = parsed.child(0);
		expect(Number(paragraph.child(0).attrs.timestamp)).toBe(Date.UTC(2024, 1, 29));
		expect(paragraph.child(1).attrs.text).toBe('Choose a date');
		expect(paragraph.child(2).attrs).toMatchObject({
			id: '1f642',
			shortName: ':slight_smile:',
			text: '🙂',
		});
		expect(confluenceTransformer.parse(confluenceTransformer.encode(parsed)).eq(parsed)).toBe(true);
	});

	it('retains file metadata and defaults an unknown single-media layout to center', () => {
		const input =
			'<fab:media-single layout="unknown"><fab:media media-id="attachment" media-type="file" media-collection="page"' +
			' width="240" height="160" file-name="figure.png" file-size="4096" file-mime-type="image/png"/></fab:media-single>';
		const parsed = confluenceTransformer.parse(input);
		const single = parsed.child(0);

		expect(single.attrs.layout).toBe('center');
		expect(single.child(0).attrs).toMatchObject({
			id: 'attachment',
			collection: 'page',
			width: 240,
			height: 160,
			__fileName: 'figure.png',
			__fileSize: 4096,
			__fileMimeType: 'image/png',
		});
		expect(confluenceTransformer.parse(confluenceTransformer.encode(parsed)).eq(parsed)).toBe(true);
	});

	it('preserves Confluence page link metadata through a storage round trip', () => {
		const link = defaultSchema.marks.link.create({
			href: '/wiki/pages/42',
			__confluenceMetadata: { linkType: 'page', contentId: '42', spaceKey: 'DOC' },
		});
		const paragraph = defaultSchema.nodes.paragraph.create(
			null,
			defaultSchema.text('Guide', [link]),
		);
		const original = defaultSchema.nodes.doc.create(null, paragraph);

		const storage = confluenceTransformer.encode(original);

		expect(storage).toContain('<fab:adf>');
		expect(confluenceTransformer.parse(storage).eq(original)).toBe(true);
	});

	it('keeps overlapping inline comment references in storage order', () => {
		const storage =
			'<p><ac:inline-comment-marker ac:ref="outer"><ac:inline-comment-marker ac:ref="inner">' +
			'text</ac:inline-comment-marker></ac:inline-comment-marker></p>';

		const parsed = confluenceTransformer.parse(storage);
		expect(
			parsed
				.child(0)
				.child(0)
				.marks.map((mark) => mark.attrs.reference),
		).toEqual(['inner', 'outer']);
		expect(confluenceTransformer.encode(parsed)).toBe(storage);
	});

	it('preserves fixed column widths, spans, and header cells across a table round trip', () => {
		const markup =
			'<table style="width: 400px"><colgroup><col style="width: 25%"/><col style="width: 300px"/></colgroup>' +
			'<tbody><tr><th colspan="2" data-highlight-colour="#123456"><p>header</p></th></tr>' +
			'<tr><td><p>one</p></td><td><p>two</p></td></tr></tbody></table>';
		const parsed = confluenceTransformer.parse(markup);
		const header = parsed.child(0).child(0).child(0);

		expect(header.type).toBe(defaultSchema.nodes.tableHeader);
		expect(header.attrs).toMatchObject({ colspan: 2, colwidth: [100, 300], background: '#123456' });
		const encoded = confluenceTransformer.encode(parsed);
		expect(encoded).toContain('class="wrapped fixed-table"');
		expect(confluenceTransformer.parse(encoded).eq(parsed)).toBe(true);
	});

	it('retains opaque storage markup at both block and inline positions', () => {
		const storage =
			'<widget kind="block"><b>opaque</b></widget><p>before<widget kind="inline"><i>hidden</i></widget>after</p>';
		const parsed = confluenceTransformer.parse(storage);

		expect(parsed.child(0).type).toBe(defaultSchema.nodes.confluenceUnsupportedBlock);
		expect(parsed.child(1).child(1).type).toBe(defaultSchema.nodes.confluenceUnsupportedInline);
		expect(confluenceTransformer.encode(parsed)).toBe(storage);
	});

	it('preserves panel type, title, and rich body when editing a tip macro', () => {
		const storage =
			'<ac:structured-macro ac:name="tip" ac:schema-version="1">' +
			'<ac:parameter ac:name="title">Remember</ac:parameter>' +
			'<ac:rich-text-body><p>Save first.</p></ac:rich-text-body></ac:structured-macro>';
		const parsed = confluenceTransformer.parse(storage);
		const panel = parsed.child(0);

		expect(panel.attrs.panelType).toBe('success');
		expect(panel.child(0).attrs.level).toBe(3);
		expect(panel.child(0).textContent).toBe('Remember');
		expect(confluenceTransformer.encode(parsed)).toBe(storage);
	});

	it('preserves task states and omits the storage body for an empty task', () => {
		const xml =
			'<ac:task-list><ac:task><ac:task-id>1</ac:task-id><ac:task-status>incomplete</ac:task-status>' +
			'<ac:task-body><span class="placeholder-inline-tasks">open</span></ac:task-body></ac:task>' +
			'<ac:task><ac:task-id>2</ac:task-id><ac:task-status>complete</ac:task-status></ac:task></ac:task-list>';
		const parsed = confluenceTransformer.parse(xml);

		expect(confluenceTransformer.encode(parsed)).toBe(xml);
	});

	it('preserves formatting in nested lists and emits canonical storage tag names', () => {
		const input =
			'<ol><li><p><b>b</b><i>i</i><del>s</del><u>u</u><code>c</code><sub>1</sub><sup>2</sup></p>' +
			'<ul><li><p><a href="https://example.org/">link</a><br/>more</p></li></ul></li></ol><hr/>';
		const expected =
			'<ol><li><p><strong>b</strong><em>i</em><s>s</s><u>u</u><code>c</code><sub>1</sub><sup>2</sup></p>' +
			'<ul><li><p><a href="https://example.org/">link</a><br/>more</p></li></ul></li></ol><hr/>';

		expect(confluenceTransformer.encode(confluenceTransformer.parse(input))).toBe(expected);
	});

	it('round-trips formatted text and block boundaries through the public transformer', () => {
		const transformer = new ConfluenceTransformer(defaultSchema);
		const html = '<h2>Summary</h2><p>one <strong>two</strong></p>';

		const parsed = transformer.parse(html);
		expect(parsed.child(0).attrs.level).toBe(2);
		// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
		expect(parsed.child(1).child(1).marks[0].type).toBe(defaultSchema.marks.strong);
		expect(transformer.parse(transformer.encode(parsed)).eq(parsed)).toBe(true);
	});

	describe('encode', () => {
		it('should encode a document with a codeblock nested in a blockquote', () => {
			const pmDoc = doc(
				blockquote(
					code_block({ language: 'esperanto' })('Mia kusenveturilo estas plena je angiloj'),
				),
			)(defaultSchema);

			expect(confluenceTransformer.encode(pmDoc)).toEqual(
				'<blockquote><ac:structured-macro ac:name="code" ac:schema-version="1"><ac:parameter ac:name="language">esperanto</ac:parameter><ac:plain-text-body><![CDATA[Mia kusenveturilo estas plena je angiloj]]></ac:plain-text-body></ac:structured-macro></blockquote>',
			);
		});

		it('should encode a document with a media single nested in a blockquote', () => {
			const pmDoc = doc(
				blockquote(
					mediaSingle({
						layout: 'center',
						width: 354,
						widthType: 'pixel',
					})(
						media({
							width: 1024,
							alt: '6b6a0fdc-3aba-41e5-9ccb-dade3165804a.png',
							id: '397edf6e-2d0f-4d78-a855-4158fcc594e7',
							collection: 'contentId-4113639891',
							type: 'file',
							height: 1024,
						})(),
						caption('Caption on media in quote'),
					),
				),
			)(defaultSchema);

			expect(confluenceTransformer.encode(pmDoc)).toEqual(
				'<blockquote><fab:media-single layout="center"><fab:media media-id="397edf6e-2d0f-4d78-a855-4158fcc594e7" media-type="file" media-collection="contentId-4113639891" width="1024" height="1024"/><fab:adf><![CDATA[{"type":"caption","attrs":{"localId":null},"content":[{"type":"text","text":"Caption on media in quote"}]}]]></fab:adf></fab:media-single></blockquote>',
			);
		});

		it('should encode a document with a media group nested in a blockquote', () => {
			const pmDoc = doc(
				blockquote(
					mediaGroup(
						media({
							id: 'a9dfeb96-18aa-4eca-8c95-c7c19be33650',
							collection: 'contentId-4113639891',
							type: 'file',
						})(),
					),
				),
			)(defaultSchema);

			expect(confluenceTransformer.encode(pmDoc)).toEqual(
				'<blockquote><fab:media-group><fab:media media-id="a9dfeb96-18aa-4eca-8c95-c7c19be33650" media-type="file" media-collection="contentId-4113639891"/></fab:media-group></blockquote>',
			);
		});
	});

	describe('parse', () => {
		it('should create a standard empty adf for empty Confluence', () => {
			const standardEmptyAdf: JSONDocNode = {
				type: 'doc',
				version: 1,
				content: [],
			};

			expect(toJSON(confluenceTransformer.parse('<p />'))).toEqual(standardEmptyAdf);
		});

		it('keeps a Jira issue-list macro and its JQL intact through a storage round trip', () => {
			const macro =
				'<ac:structured-macro ac:name="jira">' +
				'<ac:parameter ac:name="jqlQuery">project = EDITOR AND status = Open</ac:parameter>' +
				'<ac:parameter ac:name="maximumIssues">20</ac:parameter></ac:structured-macro>';
			const storage = `<p>${macro}</p>`;

			const parsed = confluenceTransformer.parse(storage);
			const issueList = parsed.child(0).child(0);

			expect(issueList.type).toBe(defaultSchema.nodes.confluenceUnsupportedInline);
			expect(issueList.attrs.cxhtml).toBe(macro);
			expect(confluenceTransformer.encode(parsed)).toBe(storage);
		});

		describe('should parse jira issue node', () => {
			it('should be parsed as text', () => {
				const html =
					'<ac:structured-macro ac:name="JIRA"><ac:parameter ac:name="key">testKey123</ac:parameter></ac:structured-macro>';
				const expectedADF: JSONDocNode = {
					type: 'doc',
					version: 1,
					content: [
						{
							type: 'paragraph',
							content: [
								{
									type: 'text',
									text: 'testKey123',
								},
							],
						},
					],
				};

				expect(toJSON(confluenceTransformer.parse(html))).toEqual(expectedADF);
			});
		});

		describe('should parse background color', () => {
			const html = '<p><span style="background-color: #ffff00">Highlighted text</span></p>';

			it('should be parsed as text', () => {
				const expectedADF: JSONDocNode = {
					type: 'doc',
					version: 1,
					content: [
						{
							type: 'paragraph',
							content: [
								{
									type: 'text',
									text: 'Highlighted text',
									marks: [{ type: 'backgroundColor', attrs: { color: '#ffff00' } }],
								},
							],
						},
					],
				};

				expect(toJSON(confluenceTransformer.parse(html))).toEqual(expectedADF);
			});
		});

		it('should parse a document with a codeblock nested in a blockquote', () => {
			const cxhtmlDoc =
				'<blockquote><ac:structured-macro ac:name="code" ac:schema-version="1"><ac:parameter ac:name="language">esperanto</ac:parameter><ac:plain-text-body><![CDATA[Mia kusenveturilo estas plena je angiloj]]></ac:plain-text-body></ac:structured-macro></blockquote>';
			const pmDoc = doc(
				blockquote(
					code_block({ language: 'esperanto' })('Mia kusenveturilo estas plena je angiloj'),
				),
			)(defaultSchema);

			expect(confluenceTransformer.parse(cxhtmlDoc).toJSON()).toEqual(pmDoc.toJSON());
		});

		it('should parse a document with a media single nested in a blockquote', () => {
			const cxhtmlDoc =
				'<blockquote><fab:media-single layout="center"><fab:media media-id="397edf6e-2d0f-4d78-a855-4158fcc594e7" media-type="file" media-collection="contentId-4113639891" width="1024" height="1024"/></fab:media-single></blockquote>';
			// Captions on media aren't supported by this transformer, width and alt text neither
			const pmDoc = doc(
				blockquote(
					mediaSingle({
						layout: 'center',
					})(
						media({
							width: 1024,
							id: '397edf6e-2d0f-4d78-a855-4158fcc594e7',
							collection: 'contentId-4113639891',
							type: 'file',
							height: 1024,
						})(),
					),
				),
			)(defaultSchema);

			expect(confluenceTransformer.parse(cxhtmlDoc).toJSON()).toEqual(pmDoc.toJSON());
		});

		it('should parse a document with a media group nested in a blockquote', () => {
			const cxhtmlDoc =
				'<blockquote><fab:media-group><fab:media media-id="a9dfeb96-18aa-4eca-8c95-c7c19be33650" media-type="file" media-collection="contentId-4113639891"/></fab:media-group></blockquote>';
			const pmDoc = doc(
				blockquote(
					mediaGroup(
						media({
							id: 'a9dfeb96-18aa-4eca-8c95-c7c19be33650',
							collection: 'contentId-4113639891',
							type: 'file',
						})(),
					),
				),
			)(defaultSchema);

			expect(confluenceTransformer.parse(cxhtmlDoc).toJSON()).toEqual(pmDoc.toJSON());
		});
	});
});
