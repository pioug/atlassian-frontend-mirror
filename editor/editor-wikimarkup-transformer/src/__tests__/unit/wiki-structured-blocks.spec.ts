import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../encoder';

describe('wiki container encoding', () => {
	const paragraph = (value: string) => schema.node('paragraph', null, [schema.text(value)]);

	it('places the title above the body of an expand', () => {
		const node = schema.node('expand', { title: 'Summary' }, [paragraph('Details')]);

		expect(encode(node)).toBe('*Summary*\n\nDetails');
	});

	it('keeps child blocks in order when serializing a bodied sync block', () => {
		const node = schema.node('bodiedSyncBlock', null, [paragraph('First'), paragraph('Second')]);

		expect(encode(node)).toBe('First\nSecond');
	});

	it.each([
		['note', '#eae6ff'],
		['warning', '#fffae6'],
		['error', '#ffebe6'],
	])('preserves the %s panel type as its wiki color', (panelType, color) => {
		const panel = schema.node('panel', { panelType }, [paragraph('Details')]);

		expect(encode(panel)).toBe(`{panel:bgColor=${color}}\nDetails\n{panel}`);
	});
});
