import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { defaultMarkdownParser } from '@atlaskit/editor-prosemirror/markdown';

import { BitbucketTransformer } from '../..';

const transformer = new BitbucketTransformer(defaultSchema, {
	disableBitbucketLinkStripping: true,
	parseExpandMarkdown: true,
});

function readExpand(body: string) {
	const code = document.createElement('code');
	code.textContent = 'Title\n' + body;
	const doc = transformer.parse('<div class="language-expand">' + code.outerHTML + '</div>', {
		shouldParseCaptions: true,
	});
	doc.check();
	return doc;
}

function roundTrip(body: string) {
	const raw = transformer.encode(readExpand(body));
	const reopened = readExpand(raw.split('\n').slice(2, -1).join('\n'));
	expect(transformer.encode(reopened)).toBe(raw);
	return reopened.child(0).child(0);
}

it('keeps mentions inside code when the language contains a backtick', () => {
	const block = roundTrip('~~~~a`b\n~~~\n@{abc}\n~~~~');
	expect(block.type.name).toBe('codeBlock');
	expect(block.attrs.language).toBe('a`b');
	expect(block.textContent).toBe('~~~\n@{abc}');
});

it('preserves a trailing newline in a fenced code block', () => {
	expect(roundTrip('~~~js\nx\n\n~~~').textContent).toBe('x\n');
});

it('preserves unbalanced parentheses in link destinations', () => {
	const paragraph = roundTrip('[x](https://a.org/a\\)b)');
	expect(paragraph.textContent).toBe('x');
	expect(paragraph.child(0).marks[0]?.attrs.href).toBe('https://a.org/a)b');
});

it('keeps escaped strike markers as literal text', () => {
	const paragraph = roundTrip('a \\~\\~literal\\~\\~ b');
	expect(paragraph.textContent).toBe('a ~~literal~~ b');
	expect(paragraph.child(0).marks).toHaveLength(0);
});

it('leaves Markdown outside expands unchanged when opted in', () => {
	const legacy = new BitbucketTransformer(defaultSchema, { disableBitbucketLinkStripping: true });
	const doc = transformer.parse(
		'<p>~~literal~~ <a href="https://a.org/a)b">x</a></p><pre><code>x\n</code></pre>',
	);
	expect(transformer.encode(doc)).toBe(legacy.encode(doc));
});

it.each([
	['a\\\\b', 'a%5Cb'],
	['a\\\\\\\\b', 'a%5C%5Cb'],
	['a%5C%5Cb', 'a%5C%5Cb'],
])('keeps escaped backslashes stable in link and image destinations: %s', (url, expected) => {
	const link = roundTrip('[x](https://a.org/' + url + ')');
	expect(link.child(0).marks[0]?.attrs.href).toBe('https://a.org/' + expected);
	const image = roundTrip('![](https://a.org/' + url + ')');
	expect(image.child(0).attrs.url).toBe('https://a.org/' + expected);
});

it('preserves consecutive backslashes in plain text and code', () => {
	const paragraph = roundTrip('a\\\\\\\\b and `c\\\\d`');
	expect(paragraph.textContent).toBe('a\\\\b and c\\\\d');
});

it.each(['{', '}', '[', ']', '~', '|'])(
	'preserves backslash runs before %s independently of surrounding escapes',
	(marker) => {
		for (let count = 1; count <= 8; count++) {
			const raw = 'a' + '\\'.repeat(count) + marker;
			const expected = 'a' + '\\'.repeat(Math.floor(count / 2)) + marker;
			expect(roundTrip(raw).textContent).toBe(expected);
			expect(roundTrip(raw + ' and \\~').textContent).toBe(expected + ' and ~');
		}
	},
);

it.each([
	['[a\\\\](https://e.org)', 'link'],
	['~~a\\\\~~', 'strike'],
])('leaves the closing delimiter after a literal backslash in %s', (body, mark) => {
	const text = roundTrip(body).child(0);
	expect(text.textContent).toBe('a\\');
	expect(text.marks[0]?.type.name).toBe(mark);
});

it.each(['[b](https://e.org)', '~~b~~'])('preserves a backslash before %s', (markup) => {
	const paragraph = roundTrip('a\\\\' + markup);
	expect(paragraph.child(0).textContent).toBe('a\\');
	expect(paragraph.child(1).textContent).toBe('b');
	expect(paragraph.child(1).marks).toHaveLength(1);
});

it('keeps escaped tildes inside strike formatting', () => {
	const text = roundTrip('~~a\\~b~~').child(0);
	expect(text.textContent).toBe('a~b');
	expect(text.marks[0]?.type.name).toBe('strike');
});

it('decodes escaped punctuation in URLs once, independently of literal backslashes', () => {
	const link = roundTrip('[x](https://a.org/a\\\\~b\\~c)');
	expect(link.child(0).marks[0]?.attrs.href).toBe('https://a.org/a%5C~b~c');
	expect(roundTrip('![](https://a.org/a\\\\~b\\~c)').child(0).attrs.url).toBe(
		'https://a.org/a%5C~b~c',
	);
});

it('keeps literal entity names through edits in both expand levels', () => {
	const body = 'a\\&amp;b **\\&copy;** \\&#92;| \\~';
	expect(roundTrip(body).textContent).toBe('a&amp;b &copy; &#92;| ~');
	expect(roundTrip('~~~expand\nChild\n' + body + '\n~~~').textContent).toBe(
		'a&amp;b &copy; &#92;| ~',
	);
});

it('preserves decoded backslashes, code and marker-like text next to escaped punctuation', () => {
	expect(roundTrip('bb-escaped-0- a&#92;| \\~').textContent).toBe('bb-escaped-0- a\\| ~');
	expect(roundTrip('~~~js\n\\~ \\\\~ \\{ \\[\n~~~').textContent).toBe('\\~ \\\\~ \\{ \\[');
});

it.each(['[', ']', '{', '}', '~'])('retains italic text next to escaped %s', (marker) => {
	const paragraph = roundTrip('_foo_\\' + marker);
	expect(paragraph.textContent).toBe('foo' + marker);
	expect(paragraph.child(0).marks[0]?.type.name).toBe('em');
	expect(paragraph.child(1).marks).toHaveLength(0);
});

it.each(['&amp;', 'a&amp;b', "data-caption='&amp;'", '<https://a.org>', '-bb-escaped-0- ~'])(
	'preserves editor-authored literal text %s',
	(text) => {
		const value = defaultSchema.node('doc', null, [
			defaultSchema.node('expand', { title: 'Title' }, [
				defaultSchema.node('paragraph', null, defaultSchema.text(text)),
			]),
		]);
		const raw = transformer.encode(value);
		const reopened = readExpand(raw.split('\n').slice(2, -1).join('\n'));
		expect(reopened.child(0).child(0).content.toJSON()).toEqual(
			value.child(0).child(0).content.toJSON(),
		);
	},
);

it('keeps a URL-like link label distinct from the actual destination', () => {
	const text = roundTrip('[\\<https://a.org>](https://b.org/?q=x\\&amp;y)').child(0);
	expect(text.textContent).toBe('<https://a.org>');
	expect(text.marks[0]?.attrs.href).toBe('https://b.org/?q=x&amp;y');
});

it.each(['(', ')'])('keeps captioned media with an unmatched %s in the URL', (paren) => {
	const image = roundTrip(
		'![](https://a.org/a\\' + paren + "){: data-layout='center' data-caption='a\\' }",
	);
	expect(image.type.name).toBe('mediaSingle');
	expect(image.child(0).attrs.url).toBe('https://a.org/a' + paren);
	expect(image.child(1).textContent).toBe('a\\');
});

it('keeps a backslash before caption punctuation', () => {
	const image = roundTrip("![](https://a.org/a){: data-layout='center' data-caption='a\\&#42;' }");
	expect(image.child(1).textContent).toBe('a\\*');
});

it('restores escaped punctuation in image titles used as captions', () => {
	expect(roundTrip("![a](https://a.org/x 'a\\~')").child(1).textContent).toBe('a~');
});

it('restores escaped fence language names without exposing internal markers', () => {
	const code = roundTrip('~~~c\\[x\\]\nexample\n~~~');
	expect(code.attrs.language).toBe('c[x]');
});

it.each(['~', '{', '}', '[', ']', '|'])(
	'keeps a literal backslash before %s in autolinks but decodes ordinary link escapes',
	(char) => {
		const url = 'https://a.org/a\\' + char + 'b';
		const autolink = roundTrip('<' + url + '>').child(0);
		expect(autolink.textContent).toBe(url);
		expect(autolink.marks[0]?.attrs.href).toBe(
			'https://a.org/a%5C' + encodeURIComponent(char) + 'b',
		);
		const ordinary = roundTrip('[x](' + url + ')').child(0);
		expect(ordinary.marks[0]?.attrs.href).toBe('https://a.org/a' + encodeURIComponent(char) + 'b');
	},
);

it.each(['&#45;', '&#x2d;', '&#x2D;'])(
	'keeps marker-like text produced by %s and escaped punctuation independent',
	(entity) => {
		const body = entity + 'bb-escaped-4- and \\~';
		expect(roundTrip(body).textContent).toBe('-bb-escaped-4- and ~');
		expect(roundTrip('~~~expand\nInner\n' + body + '\n~~~').textContent).toBe(
			'-bb-escaped-4- and ~',
		);
	},
);

it('never interprets entity or percent-decoded control characters as escapes', () => {
	const value = readExpand('&#0;4 &#x0;5 <https://a.org/a%004> \\~');
	const paragraph = value.child(0).child(0);
	expect(paragraph.child(0).textContent).toBe('\ufffd4 \ufffd5 ');
	expect(paragraph.child(1).marks[0]?.attrs.href).toBe('https://a.org/a%004');
	expect(paragraph.child(1).textContent).not.toContain('~');
	expect(paragraph.lastChild?.textContent).toBe(' ~');
});

it('keeps marker-like text and escaped URLs inside code verbatim', () => {
	const literal = '<https://a.org/a\\~b> &#45;bb-escaped-4- \\~';
	expect(roundTrip('~~~js\n' + literal + '\n~~~').textContent).toBe(literal);
});

it.each([
	['a\\[1\\].png', 'a[1].png'],
	['a\\~b &amp; c', 'a~b & c'],
	['a\\\\b \\*x\\*', 'a\\b *x*'],
])('keeps all image alt text tokens through edits: %s', (raw, alt) => {
	const image = roundTrip('![' + raw + '](https://a.org/x.png)');
	expect(image.child(0).attrs.alt).toBe(alt);
});

it('isolates rich escape and media handling from the shared parser and other documents', () => {
	const markdown = 'a\\~b @\\{abc\\}';
	const html = '<img src="https://a.org/x.png" alt="a[1].png">';
	const legacy = new BitbucketTransformer(defaultSchema);
	const disabled = new BitbucketTransformer(defaultSchema, { parseExpandMarkdown: false });
	const expected = legacy.encode(legacy.parse(html));
	readExpand(markdown);
	expect(defaultMarkdownParser.parse(markdown).textContent).toBe('a~b @{abc}');
	expect(expected).not.toContain('a[1].png');
	for (const instance of [legacy, disabled, transformer]) {
		expect(instance.encode(instance.parse(html))).toBe(expected);
	}
});
