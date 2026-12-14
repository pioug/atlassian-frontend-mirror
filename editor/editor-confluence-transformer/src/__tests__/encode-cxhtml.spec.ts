import encodeCxhtml from '../encode-cxhtml';

describe('encodeCxhtml', () => {
	it('serializes a namespaced node and restores its position between its siblings', () => {
		const xml = new DOMParser().parseFromString(
			'<root xmlns:ac="http://example.com/ac"><before/><ac:parameter ac:name="title">A &amp; B</ac:parameter><after/></root>',
			'application/xml',
		);
		const parent = xml.documentElement;
		const [before, parameter, after] = Array.from(parent.children);

		// @ts-expect-error TS2345: noUncheckedIndexedAccess flags this pre-existing access assumption.
		expect(encodeCxhtml(parameter)).toBe('<ac:parameter ac:name="title">A &amp; B</ac:parameter>');
		// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
		expect(parameter.parentNode).toBe(parent);
		// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
		expect(parameter.previousSibling).toBe(before);
		// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
		expect(parameter.nextSibling).toBe(after);
	});
});
