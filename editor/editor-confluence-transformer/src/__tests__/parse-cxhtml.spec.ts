import parseCxhtml from '../parse-cxhtml';

describe('parseCxhtml', () => {
	it('retains text spacing inside macro bodies while trimming whitespace between blocks', () => {
		const xml = parseCxhtml(
			'<p>  first   paragraph </p>\n <ac:plain-text-body>  first\n  second  </ac:plain-text-body>',
		);

		expect(xml.body.childNodes).toHaveLength(2);
		expect(xml.body.firstChild?.textContent).toBe('first paragraph');
		expect(
			// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
			xml.getElementsByTagNameNS('http://example.com/ac', 'plain-text-body')[0].textContent,
		).toBe('  first\n  second  ');
	});
});
