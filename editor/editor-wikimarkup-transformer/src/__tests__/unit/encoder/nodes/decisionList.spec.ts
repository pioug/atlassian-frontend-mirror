import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../../../encoder/index';

describe('wiki list encoding', () => {
	it('uses the decision marker for a decision list', () => {
		const decisionList = schema.node('decisionList', { localId: 'd' }, [
			schema.node('decisionItem', { localId: 'c', state: 'DECIDED' }, [schema.text('Ship')]),
		]);
		expect(encode(decisionList)).toBe('* <> Ship');
	});
});
