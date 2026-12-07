import { EM_DASH } from '../../char';
import { WikiMarkupTransformer } from '../../index';

describe('wiki inline special formats', () => {
	const transformer = new WikiMarkupTransformer();

	it.each([
		['~below~', 'below', 'sub'],
		['^above^', 'above', 'sup'],
	])('retains the script position from %j', (wiki, text, type) => {
		const node = transformer.parse(wiki).firstChild?.firstChild;

		expect(node?.text).toBe(text);
		expect(node?.marks[0]?.type.name).toBe('subsup');
		expect(node?.marks[0]?.attrs.type).toBe(type);
	});

	it('keeps delimiters inside monospace as literal text', () => {
		const node = transformer.parse('{{*raw*}}').firstChild?.firstChild;

		expect(node?.text).toBe('*raw*');
		expect(node?.marks.map((mark) => mark.type.name)).toStrictEqual(['code']);
	});

	it('adds the citation prefix without converting its inline dash sequence', () => {
		const node = transformer.parse('??Ada -- notes??').firstChild?.firstChild;

		expect(node?.text).toBe(`${EM_DASH} Ada -- notes`);
		expect(node?.marks.map((mark) => mark.type.name)).toStrictEqual(['em']);
	});
});
