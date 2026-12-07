import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import type { MetaDataContext } from '../../../interfaces';
import mention, { styles } from '../../../nodes/mention';

const render = (
	attrs: { id: string; text?: string },
	text: string | null | undefined,
	context?: MetaDataContext,
): string => {
	const node = defaultSchema.nodeFromJSON({ type: 'mention', attrs });
	return mention({ node, attrs: node.attrs, marks: node.marks, text, context });
};

describe('mention node serializer', () => {
	it('should render the mention text in a span with the user id', () => {
		expect(render({ id: 'user-1', text: '@Jane' }, '@Jane')).toBe(
			'<span class="csg-mention" data-user-id="user-1">@Jane</span>',
		);
	});

	it('should render an unknown mention when the text is missing', () => {
		expect(render({ id: 'user-1' }, undefined)).toBe(
			'<span class="csg-mention" data-user-id="user-1">@unknown</span>',
		);
		expect(render({ id: 'user-1' }, null)).toContain('>@unknown</span>');
		expect(render({ id: 'user-1' }, '')).toContain('>@unknown</span>');
	});

	it.each(['all', 'here'])('should render the special mention %s from its id', (id) => {
		expect(render({ id, text: '@ignored' }, '@ignored')).toBe(
			`<span class="csg-mention" data-user-id="${id}">@${id}</span>`,
		);
	});

	it('should use the highlighted class when the id matches the highlighted mention', () => {
		const html = render({ id: 'user-1', text: '@Jane' }, '@Jane', {
			highlightedMentionNodeID: 'user-1',
		});

		expect(html).toBe('<span class="csg-mention-highlighted" data-user-id="user-1">@Jane</span>');
	});

	it('should use the normal class when the highlighted id is a different user', () => {
		const html = render({ id: 'user-1', text: '@Jane' }, '@Jane', {
			highlightedMentionNodeID: 'user-2',
		});

		expect(html).toContain('class="csg-mention"');
	});

	it('should use the normal class when the context has no highlighted id', () => {
		expect(render({ id: 'user-1' }, '@Jane', {})).toContain('class="csg-mention"');
		expect(render({ id: 'user-1' }, '@Jane')).toContain('class="csg-mention"');
	});

	it('should export styles that contain both mention classes', () => {
		expect(styles).toContain('.csg-mention {');
		expect(styles).toContain('.csg-mention-highlighted {');
	});
});
