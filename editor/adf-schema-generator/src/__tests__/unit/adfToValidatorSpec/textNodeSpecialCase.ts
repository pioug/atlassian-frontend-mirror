import { $or } from '../../../$or';
import { adfNode } from '../../../adfNode';
import { adfToValidatorSpec } from '../../../transforms/adfToValidatorSpec/adfToValidatorSpec';
import type { ValidatorSpecNode } from '../../../transforms/adfToValidatorSpec/ValidatorSpec';

test('should add text property to text node [special case]', () => {
	const text = adfNode('text').define({});
	const node = adfNode('p').define({
		root: true,
		content: [$or(text)],
	});
	const result = adfToValidatorSpec(node);
	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
	expect((result.text.json as ValidatorSpecNode).props.text).toEqual({
		minLength: 1,
		type: 'string',
	});
});
