import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import getRuleNodeView from '../../../../parser/nodes/rule';

it('keeps a rule literal inside a panel and creates a rule at the document root', () => {
	expect(getRuleNodeView(schema, schema.nodes.panel).textContent).toBe('---');
	expect(getRuleNodeView(schema, null).type.name).toBe('rule');
});
