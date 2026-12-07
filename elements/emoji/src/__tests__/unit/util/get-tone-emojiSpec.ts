import type { EmojiProvider } from '../../../api/EmojiResource';
import type { EmojiDescription } from '../../../types';
import { toneEmojiShortName } from '../../../util/filters';
import { getToneEmoji } from '../../../util/get-tone-emoji';

const raisedHand: EmojiDescription = {
	id: '270b',
	shortName: ':raised_hand:',
	type: 'STANDARD',
	category: 'PEOPLE',
	searchable: true,
	representation: undefined,
};

const createProvider = (findByShortName: jest.Mock): EmojiProvider =>
	({ findByShortName }) as unknown as EmojiProvider;

describe('getToneEmoji', () => {
	it('looks up the tone emoji by its shortName exactly once', () => {
		const findByShortName = jest.fn();

		getToneEmoji(createProvider(findByShortName));

		expect(findByShortName).toHaveBeenCalledTimes(1);
		expect(findByShortName).toHaveBeenCalledWith(':raised_hand:');
		expect(findByShortName).toHaveBeenCalledWith(toneEmojiShortName);
	});

	it('returns the emoji when the provider resolves synchronously', () => {
		const findByShortName = jest.fn().mockReturnValue(raisedHand);

		expect(getToneEmoji(createProvider(findByShortName))).toBe(raisedHand);
	});

	it('returns undefined when the provider does not know the tone emoji', () => {
		const findByShortName = jest.fn().mockReturnValue(undefined);

		expect(getToneEmoji(createProvider(findByShortName))).toBeUndefined();
	});

	it('returns the provider promise when the provider resolves asynchronously', async () => {
		const promise = Promise.resolve(raisedHand);
		const findByShortName = jest.fn().mockReturnValue(promise);

		const result = getToneEmoji(createProvider(findByShortName));

		expect(result).toBe(promise);
		await expect(result).resolves.toBe(raisedHand);
	});

	it('propagates a rejection from the provider', async () => {
		const error = new Error('lookup failed');
		const findByShortName = jest.fn().mockReturnValue(Promise.reject(error));

		await expect(getToneEmoji(createProvider(findByShortName))).rejects.toBe(error);
	});
});
