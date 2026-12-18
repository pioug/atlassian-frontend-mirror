import { BoxSchema } from '../schemas';

describe('Box presentation tokens', () => {
	it('preserves supported styling and child references', () => {
		const input = {
			children: ['row'],
			backgroundColor: 'color.background.information',
			padding: 'space.100',
			paddingInlineStart: 'space.300',
			borderRadius: 'radius.medium',
		};
		expect(BoxSchema.parse(input)).toEqual(input);
		expect(BoxSchema.parse({ children: ['row'] })).toEqual({ children: ['row'] });
	});

	it.each([
		{ backgroundColor: '#e9f2ff' },
		{ backgroundColor: 'color.background.danger.bold' },
		{ padding: '8px' },
		{ padding: -8 },
		{ paddingInlineStart: '32px' },
		{ paddingInlineStart: 'space.1000' },
		{ borderRadius: '100%' },
		{ borderRadius: 'radius.large' },
	])('rejects unsupported styling %p', (styling) => {
		expect(BoxSchema.safeParse({ children: ['row'], ...styling }).success).toBe(false);
	});

	it('strips arbitrary CSS and interaction props', () => {
		expect(
			BoxSchema.parse({
				children: ['row'],
				style: { position: 'fixed' },
				xcss: { color: 'red' },
				onClick: { event: { name: 'apply' } },
				isSelected: true,
			}),
		).toEqual({ children: ['row'] });
	});
});
