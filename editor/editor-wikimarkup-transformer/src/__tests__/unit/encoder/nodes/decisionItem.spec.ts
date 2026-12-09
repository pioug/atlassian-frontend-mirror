import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { decisionItem } from '../../../../encoder/nodes/decisionItem';

it('puts the decision marker before formatted decision text', () => {
	const node = schema.node('decisionItem', { localId: 'decision', state: 'DECIDED' }, [
		schema.text('Ship', [schema.mark('strong')]),
	]);

	expect(decisionItem(node)).toBe('* <> *Ship*');
});
