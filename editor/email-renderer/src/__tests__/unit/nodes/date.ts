import MockDate from 'mockdate';

import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import date, { styles } from '../../../nodes/date';

const NOW = '2026-06-15T12:00:00.000Z';
const PAST = String(Date.UTC(2026, 5, 10, 12));
const FUTURE = String(Date.UTC(2026, 5, 20, 12));

const taskItem = (state: string): PMNode =>
	defaultSchema.nodeFromJSON({ type: 'taskItem', attrs: { localId: 'a', state } });

const render = (timestamp: string, parent?: PMNode, ancestors?: PMNode[]): string => {
	const node = defaultSchema.nodeFromJSON({ type: 'date', attrs: { timestamp } });
	return date({ node, attrs: node.attrs, marks: node.marks, parent, ancestors });
};

describe('date node serializer', () => {
	beforeEach(() => {
		MockDate.set(NOW);
	});

	afterEach(() => {
		MockDate.reset();
	});

	it('should render a past date in normal text with the neutral class', () => {
		expect(render(PAST)).toBe('<span class="csg-date csg-date-neutral">10 Jun 2026</span>');
	});

	it('should render a future date in normal text with the neutral class', () => {
		expect(render(FUTURE)).toBe('<span class="csg-date csg-date-neutral">20 Jun 2026</span>');
	});

	it('should render a past date in a to do task with the red class', () => {
		expect(render(PAST, taskItem('TODO'))).toBe(
			'<span class="csg-date csg-date-red">10 Jun 2026</span>',
		);
	});

	it('should render a future date in a to do task with the neutral class', () => {
		expect(render(FUTURE, taskItem('TODO'))).toContain('csg-date-neutral');
	});

	it('should render a date of today in a to do task with the neutral class', () => {
		// Same instant as the mocked clock, so it is not before now
		expect(render(String(Date.parse(NOW)), taskItem('TODO'))).toContain('csg-date-neutral');
	});

	it('should render a past date in a done task with the neutral class', () => {
		expect(render(PAST, taskItem('DONE'))).toContain('csg-date-neutral');
	});

	it('should render a past date in a paragraph parent with the neutral class', () => {
		const paragraph = defaultSchema.nodeFromJSON({ type: 'paragraph' });

		expect(render(PAST, paragraph)).toContain('csg-date-neutral');
	});

	it('should render a past date as red when a to do block task item is an ancestor', () => {
		const blockTask = defaultSchema.nodeFromJSON({
			type: 'blockTaskItem',
			attrs: { localId: 'b', state: 'TODO' },
		});

		expect(render(PAST, undefined, [blockTask])).toContain('csg-date-red');
	});

	it('should render a past date as neutral when the block task item ancestor is done', () => {
		const blockTask = defaultSchema.nodeFromJSON({
			type: 'blockTaskItem',
			attrs: { localId: 'b', state: 'DONE' },
		});

		expect(render(PAST, undefined, [blockTask])).toContain('csg-date-neutral');
	});

	it('should render a past date as neutral when the ancestors are unrelated', () => {
		const paragraph = defaultSchema.nodeFromJSON({ type: 'paragraph' });

		expect(render(PAST, undefined, [paragraph])).toContain('csg-date-neutral');
	});

	it('should export styles that contain the date classes', () => {
		expect(styles).toContain('.csg-date {');
		expect(styles).toContain('.csg-date-red {');
		expect(styles).toContain('.csg-date-neutral {');
	});
});
