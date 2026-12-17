import parseHtml from '../../parse-html';

describe('parseHtml', () => {
	it('normalizes whitespace at block boundaries and preserves spaces between inline elements', () => {
		const { body } = parseHtml('  <p> first  <b>bold</b>   <em>next</em> </p>\n <p> second </p> ');

		expect(body.innerHTML).toBe('<p>first <b>bold</b> <em>next</em></p><p>second</p>');
	});

	it('repairs unclosed HTML paragraphs and preserves preformatted lines', () => {
		const { body } = parseHtml('<p>one<p>two<pre>  three\n  four</pre>');

		expect(body.children).toHaveLength(3);
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(body.children[0].textContent).toBe('one');
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(body.children[1].textContent).toBe('two');
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(body.children[2].textContent).toBe('  three\n  four');
	});
});
