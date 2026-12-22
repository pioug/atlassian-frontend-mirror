import encodeCxhtml from '../encode-cxhtml';

describe('encodeCxhtml', () => {
	it('serializes a namespaced node and restores its position between its siblings', () => {
		const xml = new DOMParser().parseFromString(
			'<root xmlns:ac="http://example.com/ac"><before/><ac:parameter ac:name="title">A &amp; B</ac:parameter><after/></root>',
			'application/xml',
		);
		const parent = xml.documentElement;
		const [before, parameter, after] = Array.from(parent.children);
		if (parameter === undefined) {
			throw new Error('The fixture must contain an ac:parameter element');
		}

		expect(encodeCxhtml(parameter)).toBe('<ac:parameter ac:name="title">A &amp; B</ac:parameter>');
		expect(parameter.parentNode).toBe(parent);
		expect(parameter.previousSibling).toBe(before);
		expect(parameter.nextSibling).toBe(after);
	});
});
