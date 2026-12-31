import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { defaultMarkdownParser } from '@atlaskit/editor-prosemirror/markdown';

import { BitbucketTransformer } from '../..';

const transformer = new BitbucketTransformer(defaultSchema, {
	parseExpandMarkdown: true,
	disableBitbucketLinkStripping: true,
});

function read(body: string) {
	const code = document.createElement('code');
	code.textContent = 'Title\n' + body;
	const doc = transformer.parse('<div class="language-expand">' + code.outerHTML + '</div>');
	doc.check();
	return doc;
}

it.each([
	['~~**bold**~~', 'strong', 'bold'],
	['~~[link](https://a.org)~~', 'link', 'link'],
	['[~~link~~](https://a.org)', 'link', 'link'],
	['~~_italic_~~', 'em', 'italic'],
])('retains strike and the inner mark after reopening %s', (body, mark, label) => {
	let doc = read(body);
	for (let pass = 0; pass < 3; pass++) {
		const paragraph = doc.child(0).child(0);
		expect(paragraph.textContent).toBe(label);
		const marks = paragraph.child(0).marks;
		expect(marks.map((m) => m.type.name)).toEqual(expect.arrayContaining(['strike', mark]));
		if (mark === 'link')
			expect(marks.find((m) => m.type.name === 'link')?.attrs.href).toBe('https://a.org');
		doc = read(transformer.encode(doc).split('\n').slice(2, -1).join('\n'));
	}
});

it('keeps struck mentions as mentions inside nested expands', () => {
	let doc = read('~~~expand\nChild\n~~@{id}~~\n~~~');
	for (let pass = 0; pass < 3; pass++) {
		const mention = doc.child(0).child(0).child(0).child(0);
		expect(mention.type.name).toBe('mention');
		expect(mention.attrs.id).toBe('{id}');
		expect(mention.marks.map((m) => m.type.name)).toContain('strike');
		doc = read(transformer.encode(doc).split('\n').slice(2, -1).join('\n'));
	}
});

it('keeps strike local to the opted-in parser', () => {
	const body = '~~**bold**~~';
	read(body);
	expect(defaultMarkdownParser.parse(body).textContent).toBe('~~bold~~');
	for (const options of [{}, { parseExpandMarkdown: false }]) {
		const legacy = new BitbucketTransformer(defaultSchema, options);
		expect(legacy.parse('<div class="language-expand">Title\n' + body + '</div>').textContent).toBe(
			body,
		);
	}
});

it.each(['~~before **bold** and [link](https://a.org) after~~', '~~**left** @{id} _right_~~'])(
	'keeps strike open across mixed inline nodes: %s',
	(body) => {
		const doc = read(body);
		const paragraph = doc.child(0).child(0);
		paragraph.forEach((child) => {
			expect(child.marks.map((mark) => mark.type.name)).toContain('strike');
		});
		const raw = transformer.encode(doc);
		const reopened = read(raw.split('\n').slice(2, -1).join('\n'));
		expect(transformer.encode(reopened)).toBe(raw);
		const result = reopened.child(0).child(0);
		expect(result.childCount).toBe(paragraph.childCount);
		paragraph.forEach((child, _, index) => {
			const saved = result.child(index);
			expect(saved.type.name).toBe(child.type.name);
			expect(saved.text).toBe(child.text);
			expect(saved.attrs.id).toBe(child.attrs.id);
			expect(saved.marks.map((mark) => mark.toJSON())).toEqual(
				child.marks.map((mark) => mark.toJSON()),
			);
		});
	},
);

it('leaves code, escaped tildes and an autolink destination alone', () => {
	const paragraph = read('`~~code~~` \\~\\~plain\\~\\~ <https://a.org/~~a~~>').child(0).child(0);
	expect(paragraph.textContent).toBe('~~code~~ ~~plain~~ https://a.org/~~a~~');
	expect(paragraph.lastChild?.marks[0]?.attrs.href).toBe('https://a.org/~~a~~');
});

it.each(['a~~.~~b', 'foo~~!~~', '~~@{123}~~, hello', '~~hi @{123}~~!'])(
	'preserves the boundary of a struck span in %s',
	(body) => {
		let doc = read(body);
		for (let pass = 0; pass < 3; pass++) {
			const paragraph = doc.child(0).child(0);
			const marked: string[] = [];
			paragraph.forEach((child) => {
				if (child.marks.some((mark) => mark.type.name === 'strike')) {
					marked.push(child.type.name === 'mention' ? '@' + child.attrs.id : child.textContent);
				}
			});
			expect(marked.join('')).toBe(body.split('~~')[1]);
			const encoded = transformer.encode(doc).split('\n').slice(2, -1).join('\n');
			expect(encoded).toBe(body);
			doc = read(encoded);
		}
	},
);
