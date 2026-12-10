import { isContentSizedWidth } from '../../internal/is-content-sized-width';

describe('isContentSizedWidth', () => {
	it.each(['max-content', 'min-content', 'fit-content', 'fit-content(20rem)'])(
		'is true for the intrinsic width %p',
		(width) => {
			expect(isContentSizedWidth(width)).toBe(true);
		},
	);

	it.each([
		undefined,
		null,
		0,
		200,
		'200px',
		'100%',
		'auto',
		'calc(100% + 4px)',
		'var(--content-width)',
		'calc(var(--max-content) + 8px)',
	])('is false for %p', (width) => {
		expect(isContentSizedWidth(width)).toBe(false);
	});
});
