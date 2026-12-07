import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import code, { styles as codeStyles } from '../../../marks/code';
import em, { styles as emStyles } from '../../../marks/em';
import strike, { styles as strikeStyles } from '../../../marks/strike';
import strong, { styles as strongStyles } from '../../../marks/strong';
import subsup from '../../../marks/subsup';
import underline, { styles as underlineStyles } from '../../../marks/underline';

describe('strong mark serializer', () => {
	const mark = defaultSchema.marks.strong.create();

	it('should wrap the text in a span with the strong class', () => {
		expect(strong({ mark, text: 'hello' })).toBe('<span class="csg-mark-strong">hello</span>');
	});

	it('should keep nested html content unchanged', () => {
		expect(strong({ mark, text: '<b>a</b>' })).toBe(
			'<span class="csg-mark-strong"><b>a</b></span>',
		);
	});

	it('should export styles containing the csg-mark-strong class', () => {
		expect(strongStyles).toContain('.csg-mark-strong {');
	});
});

describe('em mark serializer', () => {
	const mark = defaultSchema.marks.em.create();

	it('should wrap the text in a span with the em class', () => {
		expect(em({ mark, text: 'hello' })).toBe('<span class="csg-mark-em">hello</span>');
	});

	it('should keep nested html content unchanged', () => {
		expect(em({ mark, text: '<b>a</b>' })).toBe('<span class="csg-mark-em"><b>a</b></span>');
	});

	it('should export styles containing the csg-mark-em class', () => {
		expect(emStyles).toContain('.csg-mark-em {');
	});
});

describe('underline mark serializer', () => {
	const mark = defaultSchema.marks.underline.create();

	it('should wrap the text in a span with the underline class', () => {
		expect(underline({ mark, text: 'hello' })).toBe(
			'<span class="csg-mark-underline">hello</span>',
		);
	});

	it('should keep nested html content unchanged', () => {
		expect(underline({ mark, text: '<b>a</b>' })).toBe(
			'<span class="csg-mark-underline"><b>a</b></span>',
		);
	});

	it('should export styles containing the csg-mark-underline class', () => {
		expect(underlineStyles).toContain('.csg-mark-underline {');
	});
});

describe('strike mark serializer', () => {
	const mark = defaultSchema.marks.strike.create();

	it('should wrap the text in a span with the strike class', () => {
		expect(strike({ mark, text: 'hello' })).toBe('<span class="csg-mark-strike">hello</span>');
	});

	it('should keep nested html content unchanged', () => {
		expect(strike({ mark, text: '<b>a</b>' })).toBe(
			'<span class="csg-mark-strike"><b>a</b></span>',
		);
	});

	it('should export styles containing the csg-mark-strike class', () => {
		expect(strikeStyles).toContain('.csg-mark-strike {');
	});
});

describe('code mark serializer', () => {
	const mark = defaultSchema.marks.code.create();

	it('should wrap the text in a code tag with the code class', () => {
		expect(code({ mark, text: 'x = 1' })).toBe('<code class="csg-mark-code">x = 1</code>');
	});

	it('should export styles containing the csg-mark-code class', () => {
		expect(codeStyles).toContain('.csg-mark-code {');
	});
});

describe('subsup mark serializer', () => {
	it('should render a sub tag when type is sub', () => {
		const mark = defaultSchema.marks.subsup.create({ type: 'sub' });

		expect(subsup({ mark, text: '2' })).toBe('<sub>2</sub>');
	});

	it('should render a sup tag when type is sup', () => {
		const mark = defaultSchema.marks.subsup.create({ type: 'sup' });

		expect(subsup({ mark, text: '2' })).toBe('<sup>2</sup>');
	});
});
