import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import status, { ALLOWED_COLORS, styles } from '../../../nodes/status';

const render = (color: string, text: string = 'Done'): string => {
	const node = defaultSchema.nodeFromJSON({ type: 'status', attrs: { text, color } });
	return status({ node, attrs: node.attrs, marks: node.marks, text });
};

describe('status node serializer', () => {
	it.each(['neutral', 'blue', 'red', 'yellow', 'green', 'purple'])(
		'should render the %s legacy colour with its class',
		(color) => {
			expect(render(color)).toBe(`<span class="csg-status-${color}">Done</span>`);
		},
	);

	it.each([
		['#B3F5FF', 'b3f5ff'],
		['#ABF5D1', 'abf5d1'],
		['#D3F1A7', 'd3f1a7'],
		['#FFF0B3', 'fff0b3'],
		['#FCE4A6', 'fce4a6'],
		['#FDD0EC', 'fdd0ec'],
	])('should render the hex colour %s with the slug %s', (color, slug) => {
		expect(render(color)).toBe(`<span class="csg-status-${slug}">Done</span>`);
	});

	it('should accept a lower case hex colour', () => {
		expect(render('#b3f5ff')).toBe('<span class="csg-status-b3f5ff">Done</span>');
	});

	it('should fall back to neutral for an unknown colour', () => {
		expect(render('chartreuse')).toBe('<span class="csg-status-neutral">Done</span>');
		expect(render('#123456')).toBe('<span class="csg-status-neutral">Done</span>');
	});

	it('should fall back to neutral when the colour is missing', () => {
		const node = defaultSchema.nodeFromJSON({ type: 'status', attrs: { text: 'x', color: '' } });
		const html = status({ node, attrs: {}, marks: node.marks, text: 'x' });

		expect(html).toBe('<span class="csg-status-neutral">x</span>');
	});

	it('should render the inner text', () => {
		expect(render('blue', 'In progress')).toContain('>In progress</span>');
	});

	it('should have a style rule for every allowed colour', () => {
		ALLOWED_COLORS.forEach((color) => {
			const slug = color.replace('#', '').toLowerCase();
			expect(styles).toContain(`.csg-status-${slug} {`);
		});
	});

	it('should export styles that contain the neutral status class', () => {
		expect(styles).toContain('.csg-status-neutral {');
	});
});
