import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { markOverrideRuleFor } from '../../markOverrideRules';
import { toJSON } from '../../toJSON';

describe('toJSON', () => {
	it('retains both text and formatting on a leaf text node', () => {
		const text = defaultSchema.text('text', [defaultSchema.mark('em')]);

		expect(toJSON(text)).toStrictEqual({ type: 'text', text: 'text', marks: [{ type: 'em' }] });
	});

	it('emits content arrays for empty paragraph nodes', () => {
		expect(toJSON(defaultSchema.node('paragraph'))).toStrictEqual({
			type: 'paragraph',
			content: [],
		});
	});
});

describe('markOverrideRuleFor', () => {
	it('allows an ordinary formatting mark to replace unsupported formatting', () => {
		expect(markOverrideRuleFor('strong').canOverrideUnsupportedMark()).toBe(true);
	});

	it('keeps unknown or empty mark names on the restrictive path', () => {
		expect(markOverrideRuleFor('unknown-mark').canOverrideUnsupportedMark()).toBe(false);
		expect(markOverrideRuleFor('').canOverrideUnsupportedMark()).toBe(false);
	});
});
