import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { taskItem } from '../../../../encoder/nodes/taskItem';

it.each([
	['TODO', '** Review'],
	['DONE', '** -Review-'],
])('uses the nesting depth and completion state for %s', (state, expected) => {
	const node = schema.node('taskItem', { localId: 'task', state }, [schema.text('Review')]);

	expect(taskItem(node, 2)).toBe(expected);
});
