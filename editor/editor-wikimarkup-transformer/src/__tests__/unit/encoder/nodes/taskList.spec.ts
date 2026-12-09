/* eslint-disable
  @atlaskit/design-system/no-to-match-snapshot,
  @atlaskit/design-system/no-unsafe-inline-snapshot
  -- TODO(IND-4952): existing snapshot tests will be removed in a follow-up cleanup PR.
  See https://hello.atlassian.net/wiki/spaces/afm/pages/7146174189/LDR+Unit+Tests+-+Ban+Snapshot+tests+in+Platform
  and raise concerns in https://atlassian.enterprise.slack.com/archives/C0BD4K40BLH
*/
import {
	getSchemaBasedOnStage,
	defaultSchema as schema,
} from '@atlaskit/adf-schema/schema-default';
import { doc, taskList, taskItem } from '@atlaskit/editor-test-helpers/doc-builder';

import { encode } from '../../../../encoder/index';
import { WikiMarkupTransformer } from '../../../../index';

describe('ADF => WikiMarkup - Task', () => {
	const transformer = new WikiMarkupTransformer();

	test('should encode multi-level step up and down (task: 1 → 3 → 1)', () => {
		const stage0Schema = getSchemaBasedOnStage('stage0');
		const node = doc(
			taskList({ localId: 'tl-1' })(
				taskItem({ localId: 'ti-1', state: 'TODO' })('Level 1 item'),
				taskList({ localId: 'tl-2' })(
					taskList({ localId: 'tl-3' })(
						taskItem({ localId: 'ti-2', state: 'DONE' })('Level 3 item (stepped down)'),
					),
				),
				taskItem({ localId: 'ti-3', state: 'TODO' })('Level 1 item (stepped up)'),
			),
		)(stage0Schema);

		expect(transformer.encode(node)).toBe(
			['* Level 1 item', '*** -Level 3 item (stepped down)-', '* Level 1 item (stepped up)'].join(
				'\n',
			),
		);
	});

	test('should encode all items at max depth 4 (task: 3 wrapper layers)', () => {
		const stage0Schema = getSchemaBasedOnStage('stage0');
		const node = doc(
			taskList({ localId: 'tl-1' })(
				taskList({ localId: 'tl-2' })(
					taskList({ localId: 'tl-3' })(
						taskList({ localId: 'tl-4' })(
							taskItem({ localId: 'ti-1', state: 'TODO' })('Depth 4 - first'),
							taskItem({ localId: 'ti-2', state: 'DONE' })('Depth 4 - second'),
							taskItem({ localId: 'ti-3', state: 'TODO' })('Depth 4 - third'),
						),
					),
				),
			),
		)(stage0Schema);

		expect(transformer.encode(node)).toBe(
			['**** Depth 4 - first', '**** -Depth 4 - second-', '**** Depth 4 - third'].join('\n'),
		);
	});

	test('should encode alternating depths (task: 3 → 1 → 3 → 1)', () => {
		const stage0Schema = getSchemaBasedOnStage('stage0');
		const node = doc(
			taskList({ localId: 'tl-1' })(
				taskList({ localId: 'tl-2' })(
					taskList({ localId: 'tl-3' })(
						taskItem({ localId: 'ti-1', state: 'TODO' })('Item 1 at level 3'),
					),
				),
				taskItem({ localId: 'ti-2', state: 'DONE' })('Item 2 at level 1'),
				taskList({ localId: 'tl-4' })(
					taskList({ localId: 'tl-5' })(
						taskItem({ localId: 'ti-3', state: 'DONE' })('Item 3 at level 3'),
					),
				),
				taskItem({ localId: 'ti-4', state: 'TODO' })('Item 4 at level 1'),
			),
		)(stage0Schema);

		expect(transformer.encode(node)).toBe(
			[
				'*** Item 1 at level 3',
				'* -Item 2 at level 1-',
				'*** -Item 3 at level 3-',
				'* Item 4 at level 1',
			].join('\n'),
		);
	});

	test('should encode mixed TODO and DONE states across nesting levels', () => {
		const stage0Schema = getSchemaBasedOnStage('stage0');
		const node = doc(
			taskList({ localId: 'tl-1' })(
				taskItem({ localId: 'ti-1', state: 'DONE' })('Level 1 done'),
				taskList({ localId: 'tl-2' })(
					taskItem({ localId: 'ti-2', state: 'TODO' })('Level 2 open'),
					taskItem({ localId: 'ti-3', state: 'DONE' })('Level 2 done'),
					taskList({ localId: 'tl-3' })(
						taskItem({ localId: 'ti-4', state: 'DONE' })('Level 3 done'),
						taskItem({ localId: 'ti-5', state: 'TODO' })('Level 3 open'),
					),
				),
				taskItem({ localId: 'ti-6', state: 'TODO' })('Level 1 open'),
			),
		)(stage0Schema);

		expect(transformer.encode(node)).toBe(
			[
				'* -Level 1 done-',
				'** Level 2 open',
				'** -Level 2 done-',
				'*** -Level 3 done-',
				'*** Level 3 open',
				'* Level 1 open',
			].join('\n'),
		);
	});
});

describe('wiki list encoding', () => {
	it('preserves the different markers for completed and open tasks', () => {
		const taskList = schema.node('taskList', { localId: 't' }, [
			schema.node('taskItem', { localId: 'a', state: 'DONE' }, [schema.text('Reviewed')]),
			schema.node('taskItem', { localId: 'b', state: 'TODO' }, [schema.text('Publish')]),
		]);

		expect(encode(taskList)).toBe('* -Reviewed-\n* Publish');
	});
});
