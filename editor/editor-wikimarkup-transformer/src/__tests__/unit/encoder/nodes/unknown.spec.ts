import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { unknown } from '../../../../encoder/nodes/unknown';

it.each([
	['inlineExtension', 'inline', ''],
	['extension', 'block', '\n'],
])('preserves %s in an ADF macro with its display type', (type, display, separator) => {
	const attrs = {
		extensionType: 'example',
		extensionKey: 'badge',
		parameters: { label: 'Preview' },
	};
	const node = schema.node(type, attrs);
	const output = unknown(node);

	const opening = `{adf:display=${display}}${separator}`;
	const closing = `${separator}{adf}`;

	expect(output.startsWith(opening)).toBe(true);
	expect(output.endsWith(closing)).toBe(true);
	expect(JSON.parse(output.slice(opening.length, -closing.length))).toEqual({
		type,
		attrs: display === 'block' ? { ...attrs, layout: 'default' } : attrs,
	});
});
