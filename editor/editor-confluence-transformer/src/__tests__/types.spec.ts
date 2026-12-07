import type { Macro } from '../types';
import { parseMacro } from '../utils';

describe('Confluence macro contract', () => {
	it('represents macro identity, named parameters, and optional storage properties', () => {
		const xml = new DOMParser().parseFromString(
			'<ac:structured-macro xmlns:ac="http://example.com/ac" xmlns:fab="http://example.com/fab" ' +
				'ac:name="diagram" ac:macro-id="diagram-1"><ac:parameter ac:name="theme">light</ac:parameter>' +
				'<fab:display-type>INLINE</fab:display-type></ac:structured-macro>',
			'application/xml',
		);
		const expected = {
			macroId: 'diagram-1',
			macroName: 'diagram',
			params: { theme: 'light' },
			properties: { 'fab:display-type': 'INLINE' },
		} satisfies Macro;

		expect(parseMacro(xml.documentElement)).toEqual(expected);
	});
});
