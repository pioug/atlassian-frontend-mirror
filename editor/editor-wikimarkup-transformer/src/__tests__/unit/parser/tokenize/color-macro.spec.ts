import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { code, doc, p, textColor } from '@atlaskit/editor-test-helpers/doc-builder';

import { WikiMarkupTransformer } from '../../../../index';
import { getEditorColor } from '../../../../parser/color';
import { checkParseEncodeRoundTrips } from '../../_test-helpers';

describe('wiki color attributes', () => {
	it('creates a text color mark for a valid hex color', () => {
		const node = new WikiMarkupTransformer().parse('{color:#112233}text{color}').firstChild
			?.firstChild;

		expect(getEditorColor({ '#112233': '' })).toBe('#112233');
		expect(node?.marks[0]?.type.name).toBe('textColor');
		expect(node?.marks[0]?.attrs.color).toBe('#112233');
	});
});

// Nodes

describe.skip('WikiMarkup Transformer', () => {
	describe('color with noformat', () => {
		const WIKI_NOTATION = `{color:red}This text is in red and {noformat}this part is *preformatted* as well{noformat}.{color}`;

		checkParseEncodeRoundTrips(
			WIKI_NOTATION,
			defaultSchema,
			WIKI_NOTATION,
			doc(
				p(
					textColor({ color: '#FF0000' })('This text is in red and '),
					code('this part is *preformatted* as well'),
					textColor({ color: '#FF0000' })('.'),
				),
			),
		);
	});

	describe('color between noformat', () => {
		const WIKI_NOTATION = `{{blah}}

{color:red}Note{color}

{{blah}}`;

		checkParseEncodeRoundTrips(
			WIKI_NOTATION,
			defaultSchema,
			WIKI_NOTATION,
			doc(p(code('blah')), p(textColor({ color: '#FF0000' })('Note')), p(code('blah'))),
		);
	});

	describe('color between invalid macros', () => {
		const WIKI_NOTATION = `{invalidmacro}

{color:red}Note{color}

{invalidmacro}`;

		checkParseEncodeRoundTrips(
			WIKI_NOTATION,
			defaultSchema,
			WIKI_NOTATION,
			doc(p('{invalidmacro}'), p(textColor({ color: '#FF0000' })('Note')), p('{invalidmacro}')),
		);
	});
});
