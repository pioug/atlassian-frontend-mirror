import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import getMediaGroupNodeView from '../../../../parser/nodes/mediaGroup';
import {
	normalizeNestedExpands,
	normalizePMNodes,
	isNextLineEmpty,
} from '../../../../parser/utils/normalize';

describe('wiki parser normalization', () => {
	it('groups adjacent attachment nodes separated by a single hard break', () => {
		const nodes = [
			getMediaGroupNodeView(schema, 'first.pdf'),
			schema.node('hardBreak'),
			getMediaGroupNodeView(schema, 'second.pdf'),
		];

		const result = normalizePMNodes(nodes, schema, 'doc');

		expect(result).toHaveLength(1);
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		expect(result[0].childCount).toBe(2);
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		expect(result[0].child(1).attrs.id).toBe('second.pdf');
	});

	it('preserves distinct attachment groups across a paragraph boundary', () => {
		const paragraph = schema.node('paragraph', null, [schema.text('Details')]);
		const first = getMediaGroupNodeView(schema, 'first.pdf');
		const last = getMediaGroupNodeView(schema, 'last.pdf');

		expect(normalizePMNodes([first, paragraph, last], schema, 'doc')).toEqual([
			first,
			paragraph,
			last,
		]);
	});

	it('promotes an orphan nested expand at the document root', () => {
		const nested = schema.node('nestedExpand', { title: 'Details' }, [schema.node('paragraph')]);

		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		expect(normalizeNestedExpands([nested], schema, 'doc')[0].type.name).toBe('expand');
		expect(normalizeNestedExpands([nested], schema, 'tableCell')).toStrictEqual([nested]);
		expect(isNextLineEmpty(' \t')).toBe(true);
		expect(isNextLineEmpty(' next')).toBe(false);
	});
});
