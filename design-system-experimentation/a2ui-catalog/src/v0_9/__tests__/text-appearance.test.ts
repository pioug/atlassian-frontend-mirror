import { TextSchema } from '../schemas';

describe('Text appearance', () => {
	it('accepts optional ADS font weights and foreground tokens', () => {
		const caption = { text: { path: '/heading' }, variant: 'caption' };
		expect(TextSchema.parse(caption)).toEqual(caption);
		const styled = { ...caption, fontWeight: 'medium', color: 'color.text.subtle' };
		expect(TextSchema.parse(styled)).toEqual(styled);
	});

	it.each([{ color: '#505258' }, { color: 'color.border' }, { fontWeight: 500 }])(
		'rejects unsupported typography %p',
		(appearance) => {
			expect(TextSchema.safeParse({ text: 'Options', ...appearance }).success).toBe(false);
		},
	);
});
