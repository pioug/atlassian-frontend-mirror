import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import {
	calcPixelsFromCSSValue,
	findTraversalPath,
	marksFromStyle,
	getAcTagContent,
	getAcTagChildNodes,
} from '../utils';

describe('Confluence utilities', () => {
	it('converts recognized CSS declarations to marks and reports unsupported declarations', () => {
		const style = document.createElement('span').style;
		style.cssText = 'color: rgb(255, 0, 0); text-decoration: line-through';
		const marks = marksFromStyle(schema, style);
		expect(marks).toEqual(
			expect.arrayContaining([
				schema.marks.strike.create(),
				schema.marks.textColor.create({ color: '#ff0000' }),
			]),
		);

		style.cssText = 'font-family: monospace';
		expect(marksFromStyle(schema, style)).toEqual([schema.marks.code.create()]);
		style.cssText = 'font-family: serif';
		expect(() => marksFromStyle(schema, style)).toThrow(
			'Unable to derive a mark for CSS font-family: serif',
		);
	});

	it('looks up a direct macro body without matching descendants or empty elements', () => {
		const xml = new DOMParser().parseFromString(
			'<macro xmlns:ac="http://example.com/ac"><wrap><ac:parameter>nested</ac:parameter></wrap>' +
				'<ac:parameter>direct</ac:parameter><ac:rich-text-body/></macro>',
			'application/xml',
		);
		const macro = xml.documentElement;
		expect(getAcTagContent(macro, 'AC:PARAMETER')).toBe('direct');
		expect(getAcTagContent(macro, 'AC:PLAIN-TEXT-BODY')).toBeNull();
		expect(getAcTagChildNodes(macro, 'ac:parameter')?.item(0)?.textContent).toBe('direct');
		expect(getAcTagChildNodes(macro, 'ac:rich-text-body')).toBeNull();
		expect(getAcTagChildNodes(macro, 'ac:plain-text-body')).toBeNull();
	});

	it('computes absolute and rounded relative table widths and ignores unsupported units', () => {
		expect(calcPixelsFromCSSValue('42px', 200)).toBe(42);
		expect(calcPixelsFromCSSValue('25%', 102)).toBe(26);
		expect(calcPixelsFromCSSValue('0%', 200)).toBe(0);
		expect(calcPixelsFromCSSValue('4em', 200)).toBe(0);
	});

	it('visits supported nodes breadth first and keeps unsupported subtrees opaque', () => {
		const root = document.createElement('div');
		root.innerHTML = '<p><strong>one</strong></p><aside><b>hidden</b></aside><p>two</p>';

		expect(findTraversalPath(Array.from(root.children)).map((node) => node.nodeName)).toEqual([
			'P',
			'ASIDE',
			'P',
			'STRONG',
			'#text',
			'#text',
		]);
	});
});
