import { WikiMarkupTransformer } from '../../index';

it('keeps both sides literal when a strong span crosses a newline', () => {
	const paragraph = new WikiMarkupTransformer().parse('*before\nafter*').firstChild;

	expect(paragraph?.toJSON()).toMatchObject({
		content: [
			{ type: 'text', text: '*before' },
			{ type: 'hardBreak' },
			{ type: 'text', text: 'after*' },
		],
	});
	expect(paragraph?.firstChild?.marks).toHaveLength(0);
	expect(paragraph?.lastChild?.marks).toHaveLength(0);
});

it('parses formatting between nonbreaking spaces in the middle of text', () => {
	const node = new WikiMarkupTransformer().parse('Before\u00a0*bold*\u00a0after').firstChild;

	expect(node?.toJSON()).toMatchObject({
		content: [
			{ text: 'Before\u00a0' },
			{ text: 'bold', marks: [{ type: 'strong' }] },
			{ text: '\u00a0after' },
		],
	});
});

it('keeps a literal asterisk inside a strong span', () => {
	const text = new WikiMarkupTransformer().parse(String.raw`*1 \* 2*`).firstChild?.firstChild;

	expect(text?.text).toBe('1 * 2');
	expect(text?.marks.map((mark) => mark.type.name)).toStrictEqual(['strong']);
});

it('does not use a dash inside a link as the end of a strike span', () => {
	const paragraph = new WikiMarkupTransformer().parse(
		'-open [guide|https://example.com/team-docs] now-',
	).firstChild;
	const label = paragraph?.child(1);

	expect(paragraph?.textContent).toBe('open guide now');
	expect(label?.text).toBe('guide');
	expect(label?.marks.find((mark) => mark.type.name === 'link')?.attrs.href).toBe(
		'https://example.com/team-docs',
	);
	expect(label?.marks.some((mark) => mark.type.name === 'strike')).toBe(true);
});

it('keeps a color macro inside emphasis and applies both marks to its text', () => {
	const paragraph = new WikiMarkupTransformer().parse(
		'_Read {color:red}this{color} now_',
	).firstChild;
	const colored = paragraph?.child(1);

	expect(paragraph?.textContent).toBe('Read this now');
	expect(colored?.text).toBe('this');
	expect(colored?.marks.map((mark) => mark.type.name).sort()).toStrictEqual(['em', 'textColor']);
});

it('retains the code block between text with unmatched strong delimiters', () => {
	const doc = new WikiMarkupTransformer().parse('*Before {code:java}value{code} after*');

	expect(doc.childCount).toBe(3);
	expect(doc.firstChild?.textContent).toContain('*Before');
	expect(doc.child(1).type.name).toBe('codeBlock');
	expect(doc.child(1).textContent).toBe('value');
	expect(doc.lastChild?.textContent).toContain('after*');
});

it('keeps an internal asterisk that is followed by a letter', () => {
	const text = new WikiMarkupTransformer().parse('*alpha*beta*').firstChild?.firstChild;

	expect(text?.text).toBe('alpha*beta');
	expect(text?.marks.map((mark) => mark.type.name)).toStrictEqual(['strong']);
});

it('keeps an inline code span inside an emphasized sentence', () => {
	const paragraph = new WikiMarkupTransformer().parse('_Press {{Enter}} now_').firstChild;
	const code = paragraph?.child(1);

	expect(paragraph?.textContent).toBe('Press Enter now');
	expect(code?.text).toBe('Enter');
	expect(code?.marks.some((mark) => mark.type.name === 'code')).toBe(true);
	expect(paragraph?.lastChild?.marks.some((mark) => mark.type.name === 'em')).toBe(true);
});

it('retains an unmatched bracket in a strong span', () => {
	const node = new WikiMarkupTransformer().parse('*Look [here*').firstChild?.firstChild;

	expect(node?.text).toBe('Look [here');
	expect(node?.marks.map((mark) => mark.type.name)).toStrictEqual(['strong']);
});
