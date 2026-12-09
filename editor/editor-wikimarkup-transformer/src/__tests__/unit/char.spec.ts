import { EM_DASH } from '../../char';

it('uses the Unicode em dash code point', () => {
	expect(EM_DASH).toHaveLength(1);
	expect(EM_DASH.codePointAt(0)).toBe(0x2014);
});
