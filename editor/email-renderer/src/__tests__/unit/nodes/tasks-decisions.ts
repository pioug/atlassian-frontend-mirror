import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import decisionItem, { styles as decisionItemStyles } from '../../../nodes/decision-item';
import decisionList, { styles as decisionListStyles } from '../../../nodes/decision-list';
import taskItem, { styles as taskItemStyles } from '../../../nodes/task-item';
import taskList, { styles as taskListStyles } from '../../../nodes/task-list';

describe('taskList node serializer', () => {
	const node = defaultSchema.nodeFromJSON({ type: 'taskList', attrs: { localId: 'l1' } });

	const parentOf = (type: string) => defaultSchema.nodeFromJSON({ type, content: [] });

	it('should render a div with the taskList class when there is no parent', () => {
		expect(taskList({ node, attrs: node.attrs, marks: node.marks, text: 'x' })).toBe(
			'<div class="csg-taskList">x</div>',
		);
	});

	it('should add the nested class when the parent is a taskList', () => {
		const html = taskList({
			node,
			attrs: node.attrs,
			marks: node.marks,
			text: 'x',
			parent: parentOf('taskList'),
		});
		expect(html).toBe('<div class="csg-taskList csg-nestedTaskList">x</div>');
	});

	it('should not add the nested class when the parent is a listItem', () => {
		const html = taskList({
			node,
			attrs: node.attrs,
			marks: node.marks,
			text: 'x',
			parent: parentOf('listItem'),
		});
		expect(html).toBe('<div class="csg-taskList">x</div>');
	});

	it('should render a self-closing div when text is empty', () => {
		expect(taskList({ node, attrs: node.attrs, marks: node.marks, text: '' })).toBe(
			'<div class="csg-taskList"/>',
		);
	});

	it('should export styles containing both classes', () => {
		expect(taskListStyles).toContain('.csg-taskList');
		expect(taskListStyles).toContain('.csg-nestedTaskList');
	});
});

describe('taskItem node serializer', () => {
	const render = (state: string, text?: string | null): string => {
		const node = defaultSchema.nodeFromJSON({ type: 'taskItem', attrs: { localId: 't1', state } });
		return taskItem({ node, attrs: node.attrs, marks: node.marks, text });
	};

	it('should render the unchecked icon for a TODO item', () => {
		const html = render('TODO', 'Do it');
		expect(html).toContain('src="cid:csg-icon-taskItemUnchecked"');
		expect(html).not.toContain('taskItemChecked');
	});

	it('should render the checked icon for a DONE item', () => {
		const html = render('DONE', 'Done');
		expect(html).toContain('src="cid:csg-icon-taskItemChecked"');
		expect(html).not.toContain('taskItemUnchecked');
	});

	it('should put the text in the text cell and wrap it in nested tables', () => {
		const html = render('TODO', 'Do it');
		expect(html).toContain('class="csg-taskItem-textTd">Do it</td>');
		expect(html).toContain('class="csg-taskItem-iconTd"');
		expect(html).toContain('class="csg-taskItem-wrapper"');
		expect(html).toContain('csg-taskItem-mainContent');
		expect(html.match(/<table /gu)).toHaveLength(2);
	});

	it('should render nothing when text is empty, undefined or null', () => {
		expect(render('TODO', '')).toBe('');
		expect(render('DONE')).toBe('');
		expect(render('TODO', null)).toBe('');
	});

	it('should export styles containing the item classes', () => {
		expect(taskItemStyles).toContain('.csg-taskItem-img');
		expect(taskItemStyles).toContain('.csg-taskItem-iconTd');
		expect(taskItemStyles).toContain('.csg-taskItem-textTd');
		expect(taskItemStyles).toContain('.csg-taskItem-wrapper');
	});
});

describe('decisionList node serializer', () => {
	const node = defaultSchema.nodeFromJSON({ type: 'decisionList', attrs: { localId: 'd1' } });

	it('should render a div with the decisionList class and inner text', () => {
		expect(decisionList({ node, attrs: node.attrs, marks: node.marks, text: 'x' })).toBe(
			'<div class="csg-decisionList">x</div>',
		);
	});

	it('should render a self-closing div when text is empty', () => {
		expect(decisionList({ node, attrs: node.attrs, marks: node.marks, text: '' })).toBe(
			'<div class="csg-decisionList"/>',
		);
	});

	it('should export styles containing the decisionList class', () => {
		expect(decisionListStyles).toContain('.csg-decisionList');
	});
});

describe('decisionItem node serializer', () => {
	const render = (text?: string | null): string => {
		const node = defaultSchema.nodeFromJSON({
			type: 'decisionItem',
			attrs: { localId: 'd1', state: 'DECIDED' },
		});
		return decisionItem({ node, attrs: node.attrs, marks: node.marks, text });
	};

	it('should render the decision icon', () => {
		expect(render('Chosen')).toContain('src="cid:csg-icon-decision"');
	});

	it('should put the text in the text cell and wrap it in nested tables', () => {
		const html = render('Chosen');
		expect(html).toContain('class="csg-decision-textTd">Chosen</td>');
		expect(html).toContain('class="csg-decision-iconTd"');
		expect(html).toContain('class="csg-decision"');
		expect(html).toContain('csg-decision-content');
		expect(html.match(/<table /gu)).toHaveLength(2);
	});

	it('should render nothing when text is empty, undefined or null', () => {
		expect(render('')).toBe('');
		expect(render()).toBe('');
		expect(render(null)).toBe('');
	});

	it('should export styles containing the item classes', () => {
		expect(decisionItemStyles).toContain('.csg-decision {');
		expect(decisionItemStyles).toContain('.csg-decision-content');
		expect(decisionItemStyles).toContain('.csg-decision-icon');
		expect(decisionItemStyles).toContain('.csg-decision-textTd');
	});
});
