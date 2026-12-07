import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { status } from '../../encoder/nodes/status';

describe('wiki status encoding', () => {
	it.each([
		['green', '#36B37E'],
		['#b3f5ff', '#164555'],
		['#FDD0EC', '#50253F'],
		['unrecognized', '#97A0AF'],
	])('uses the wiki foreground color for %s', (color, expected) => {
		const node = schema.node('status', { color, text: 'In review' });

		expect(status(node)).toBe(`{color:${expected}}*[ IN REVIEW ]*{color}`);
		expect(node.attrs.color).toBe(color);
	});
});
