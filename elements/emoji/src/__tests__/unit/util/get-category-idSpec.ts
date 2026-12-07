import type { EmojiDescription } from '../../../types';
import { getCategoryId } from '../../../util/get-category-id';

const createEmoji = (category: string): EmojiDescription => ({
	id: 'some-id',
	shortName: ':some_emoji:',
	type: 'STANDARD',
	category,
	searchable: true,
	representation: undefined,
});

describe('getCategoryId', () => {
	it.each(['PEOPLE', 'FLAGS', 'ATLASSIAN', 'CUSTOM'])(
		'returns the %s category of the emoji',
		(category) => {
			expect(getCategoryId(createEmoji(category))).toBe(category);
		},
	);

	it('returns the category rather than the type of the emoji', () => {
		expect(getCategoryId({ ...createEmoji('CUSTOM'), type: 'SITE' })).toBe('CUSTOM');
	});

	it('returns the category as-is when it is not a known category id', () => {
		expect(getCategoryId(createEmoji('SOMETHING_ELSE'))).toBe('SOMETHING_ELSE');
	});
});
