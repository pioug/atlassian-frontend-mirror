import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { doc, hr, p } from '@atlaskit/editor-test-helpers/doc-builder';

import { rule } from '../../../../encoder/nodes/rule';
import { WikiMarkupTransformer } from '../../../../index';

describe('ADF round trip / rule', () => {
	describe('ADF => WikiMarkup - Panel', () => {
		const transformer = new WikiMarkupTransformer();

		test('should convert rule node', () => {
			const node = doc(
				p('This is a ruler'),
				hr(),
				p('I am in between a ruler'),
				hr(),
				p('I am under a ruler'),
			)(defaultSchema);
			const wiki = transformer.encode(node);
			const adf = transformer.parse(wiki).toJSON();
			expect(adf).toEqual(node.toJSON());
		});
	});
});

it('encodes a rule as a standalone wiki separator', () => {
	expect(rule(defaultSchema.node('rule'))).toBe('----');
});
