import { LozengeSchema } from '../schemas';

describe('Lozenge semantic appearance', () => {
	it.each(['neutral', 'information', 'success', 'warning', 'danger', 'discovery'])(
		'preserves the %s appearance and visible label',
		(appearance) => {
			expect(LozengeSchema.parse({ text: 'Moved', appearance })).toEqual({
				text: 'Moved',
				appearance,
			});
		},
	);

	it('allows the default appearance without other presentation props', () => {
		expect(LozengeSchema.parse({ text: 'Moved' })).toEqual({ text: 'Moved' });
	});

	it.each([
		{ text: '' },
		{ text: 'x'.repeat(101) },
		{ text: { path: '/status' } },
		{ text: 'Moved', appearance: 'moved' },
		{ text: 'Moved', appearance: '#0c66e4' },
	])('rejects invalid labels or unsupported appearances %p', (input) => {
		expect(LozengeSchema.safeParse(input).success).toBe(false);
	});
});
