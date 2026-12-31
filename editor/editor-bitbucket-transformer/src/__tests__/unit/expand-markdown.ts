import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { BitbucketTransformer } from '../..';

const expandTransformer = new BitbucketTransformer(defaultSchema, {
	disableBitbucketLinkStripping: true,
	parseExpandMarkdown: true,
});

it('keeps nested content inside the outer fence', () => {
	const doc = expandTransformer.parse(
		'<div class="language-expand">Parent\n**bold**\n\n* one\n\n```expand\nChild\n![](https://example.com/image.png)\n```</div>',
	);
	doc.check();
	const parent = doc.child(0);
	expect(parent.child(0).child(0).marks[0]?.type.name).toBe('strong');
	expect(parent.child(1).type.name).toBe('bulletList');
	const nested = parent.child(2);
	expect(nested.attrs.title).toBe('Child');
	expect(nested.type.name).toBe('nestedExpand');
	expect(nested.child(0).type.name).toBe('mediaSingle');
	expect(nested.child(0).child(0).attrs.url).toBe('https://example.com/image.png');
	const raw = expandTransformer.encode(doc);
	const reopened = expandTransformer.parse(
		`<div class="language-expand">${raw.split('\n').slice(1, -1).join('\n')}</div>`,
		{ shouldParseImageResizingAttributes: true },
	);
	expect(expandTransformer.encode(reopened)).toBe(raw);
	expect(raw).toContain('````expand\nParent');
});

it('treats embedded HTML as text', () => {
	const doc = expandTransformer.parse(
		'<div class="language-expand">Title\n&lt;img src=x onerror=alert(1)&gt;</div>',
	);
	expect(doc.textContent).toBe('<img src=x onerror=alert(1)>');
});

function readExpand(body: string) {
	const code = document.createElement('code');
	code.textContent = `Title\n${body}`;
	const doc = expandTransformer.parse(
		`<div class="language-expand"><pre>${code.outerHTML}</pre></div>`,
		{ shouldParseCaptions: true, shouldParseImageResizingAttributes: true },
	);
	doc.check();
	return doc;
}

it('keeps apostrophes in captions, image width and following text on repeated edits', () => {
	const doc = readExpand(
		"![](https://example.org/a.png){: data-width='50' data-layout='center' data-caption='Sam&#39;s photo' }\nNext",
	);
	const expand = doc.child(0);
	expect(expand.child(0).attrs.width).toBe(50);
	expect(expand.child(0).child(1).textContent).toBe("Sam's photo");
	expect(expand.child(1).child(0).text).toBe('Next');
	const raw = expandTransformer.encode(doc);
	expect(expandTransformer.encode(readExpand(raw.split('\n').slice(2, -1).join('\n')))).toBe(raw);
});

it('preserves code language, content and the outer fence', () => {
	const doc = readExpand('````js\nconst fence = "```";\n````');
	const block = doc.child(0).child(0);
	expect(block.attrs.language).toBe('js');
	expect(block.textContent).toBe('const fence = "```";');
	expect(expandTransformer.encode(doc)).toMatch(/^`{5}expand\n/u);
});

it('retains task states and Bitbucket inline nodes', () => {
	const doc = readExpand(
		"* [x] done\n* [ ] open\n\n@{abc-def} :smile:{: data-emoji-id='123' data-emoji-text='nice' } [https://example.org](https://example.org){: data-inline-card='' }",
	);
	const expand = doc.child(0);
	expect(expand.child(0).child(0).attrs.state).toBe('DONE');
	expect(expand.child(0).child(1).attrs.state).toBe('TODO');
	const inline = expand.child(1);
	expect(inline.child(0).attrs.id).toBe('{abc-def}');
	expect(inline.child(2).attrs.id).toBe('123');
	expect(inline.child(4).type.name).toBe('inlineCard');
});

it('does not turn unsafe URLs or injected attributes into active content', () => {
	const doc = readExpand(
		"[bad](javascript:alert(1))\n\n![](https://example.org/a.png){: data-caption='ok' onerror='alert(1)' }",
	);
	expect(doc.child(0).child(0).child(0).marks).toHaveLength(0);
	expect(doc.textContent).toContain("onerror='alert(1)'");
	expect(doc.child(0).child(1).childCount).toBe(1);
});

it('keeps adjacent images together without introducing blank paragraphs', () => {
	const expand = readExpand('![](https://example.org/a.png)\n![](https://example.org/b.png)').child(
		0,
	);
	expect(expand.childCount).toBe(2);
	expect(expand.child(0).type.name).toBe('mediaSingle');
	expect(expand.child(1).type.name).toBe('mediaSingle');
});

it('round trips a nested list, captioned image and JavaScript containing a fence', () => {
	const doc = readExpand(
		[
			'`````expand',
			'Child',
			'* entry',
			'',
			"![](https://example.org/a.png){: data-width='50' data-layout='center' data-caption='Sam&#39;s photo &amp; details' }",
			'',
			'````js',
			'const fence = "```";',
			'````',
			'`````',
		].join('\n'),
	);
	const raw = expandTransformer.encode(doc);
	const reopened = readExpand(raw.split('\n').slice(2, -1).join('\n'));
	for (const value of [doc, reopened]) {
		const child = value.child(0).child(0);
		expect(child.type.name).toBe('nestedExpand');
		expect(child.child(0).type.name).toBe('bulletList');
		expect(child.child(1).child(1).textContent).toBe("Sam's photo & details");
		expect(child.child(2).attrs.language).toBe('js');
		expect(child.child(2).textContent).toBe('const fence = "```";');
	}
	expect(expandTransformer.encode(reopened)).toBe(raw);
});

it('keeps task states in loose Markdown lists', () => {
	const list = readExpand('* [x] done\n\n* [ ] open').child(0).child(0);
	expect(list.type.name).toBe('taskList');
	expect(list.child(0).attrs.state).toBe('DONE');
	expect(list.child(1).attrs.state).toBe('TODO');
});

it('removes serializer placeholders in nested empty blocks without dropping meaningful characters', () => {
	const child = readExpand('~~~expand\nChild\n\u200c\n\nword\u200cword\n~~~').child(0).child(0);
	expect(child.child(0).textContent).toBe('');
	expect(child.child(1).textContent).toBe('word\u200cword');
});

it('uses the same caption formatting and dimensions as a server-rendered image', () => {
	const caption = 'Sam&#39;s &#42;&#42;bold&#42;&#42; &amp; &#96;code&#96; &lt;tag&gt;';
	const direct = expandTransformer.parse(
		`<img src="https://example.org/p.png" data-width="50" data-width-type="percentage" data-layout="center" data-caption="${caption}" />`,
		{ shouldParseImageResizingAttributes: true, shouldParseCaptions: true },
	);
	const nested = readExpand(
		`![](https://example.org/p.png){: data-width='50' data-width-type='percentage' data-layout='center' data-caption='${caption}' }`,
	);
	expect(nested.child(0).child(0).toJSON()).toEqual(direct.child(0).toJSON());
	expect(nested.child(0).child(0).child(1).textContent).toBe("Sam's bold & code <tag>");
});

it('keeps Bitbucket entities and strike syntax literal inside code', () => {
	const doc = readExpand('`@{abc} ~~literal~~` and ~~removed~~');
	expect(doc.child(0).child(0).child(0).textContent).toBe('@{abc} ~~literal~~');
	expect(doc.child(0).child(0).lastChild?.marks[0]?.type.name).toBe('strike');
});

it('keeps the line break when text follows the image on the same line', () => {
	const paragraph = readExpand('![](a.png) text\nnext').child(0).child(1);
	expect(paragraph.child(1).type.name).toBe('hardBreak');
	expect(paragraph.child(2).textContent).toBe('next');
});

it('uses only the first word of a fence info string, including nested expand fences', () => {
	const nested = readExpand('~~~~expand title\nInner\n~~~js title\nhello\n~~~\n~~~~')
		.child(0)
		.child(0);
	expect(nested.type.name).toBe('nestedExpand');
	expect(nested.attrs.title).toBe('Inner');
	expect(nested.child(0).attrs.language).toBe('js');
});

it.each([undefined, false])(
	'preserves the legacy reader and writer with parseExpandMarkdown=%s',
	(enabled) => {
		const legacy =
			enabled === undefined
				? new BitbucketTransformer(defaultSchema)
				: new BitbucketTransformer(defaultSchema, { parseExpandMarkdown: enabled });
		const html =
			'<div class="language-expand">Title\n**bold**\n\n![](a.png)\n~~~expand\nChild\ntext\n~~~</div>';
		const rich = expandTransformer.parse(html);
		expect(rich.child(0).child(2).type.name).toBe('nestedExpand');
		const plain = legacy.parse(html);
		expect(plain.child(0).content.toJSON()).toMatchObject(
			['**bold**', '![](a.png)', '~~~expand', 'Child', 'text', '~~~'].map((text) => ({
				type: 'paragraph',
				content: [{ type: 'text', text }],
			})),
		);
		expect(legacy.buildDOMTree('<div class="language-expand">incomplete</div>').innerHTML).toBe('');
		expect(() => legacy.encode(rich)).toThrow('Token type `expand` not supported');
		const ordinary = '<p>Text <strong>strong</strong></p>';
		expect(legacy.encode(legacy.parse(ordinary))).toBe('Text **strong**');
	},
);

it('keeps a quote and closing delimiter in a caption from creating a mention', () => {
	const image = readExpand(
		"![](https://example.org/a.png){: data-layout='center' data-caption='a&#39; &#125; @&#123;id&#125;' }",
	);
	const raw = expandTransformer.encode(image);
	const reopened = readExpand(raw.split('\n').slice(2, -1).join('\n'));
	for (const value of [image, reopened]) {
		expect(value.child(0).childCount).toBe(1);
		expect(value.child(0).child(0).child(1).textContent).toBe("a' } @{id}");
	}
});

it('leaves escaped mentions, emoji, checkboxes and inline cards as literal text', () => {
	const doc = readExpand(
		"@\\{abc\\} :star:\\{: data-emoji-id='123' \\}\n\n* \\[x\\] plain\n\n[x](https://example.org)\\{: data-inline-card='' \\}",
	);
	expect(doc.child(0).child(0).textContent).toBe("@{abc} :star:{: data-emoji-id='123' }");
	expect(doc.child(0).child(1).type.name).toBe('bulletList');
	expect(doc.child(0).child(1).textContent).toBe('[x] plain');
	expect(doc.child(0).child(2).textContent).toBe("x{: data-inline-card='' }");
});

it('keeps the constructor opt-in fixed across later options changes and per-call flags', () => {
	const options = { parseExpandMarkdown: false, shouldParseCaptions: true };
	const legacy = new BitbucketTransformer(defaultSchema, options);
	options.parseExpandMarkdown = true;
	const html = '<div class="language-expand">Title\n**plain**</div>';
	expect(legacy.parse(html, options).child(0).textContent).toBe('**plain**');
});

it('decodes ordinary Markdown entities without changing examples inside code', () => {
	const doc = readExpand("&#128512; &amp; &#39;\n\n~~~txt\ndata-caption='&amp; &#39;'\n~~~");
	expect(doc.child(0).child(0).textContent).toBe("😀 & '");
	expect(doc.child(0).child(1).textContent).toBe("data-caption='&amp; &#39;'");
});
