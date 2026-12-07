import { ReactionStatus } from '../types';
import {
	addOne,
	byEmojiId,
	flattenAris,
	getReactionsSortFunction,
	isRealErrorFromService,
	readyState,
	removeOne,
	updateByEmojiId,
} from './utils';

describe('isRealErrorFromService', () => {
	it('should return true for a real error', async () => {
		const errorCode = 500;
		const result = isRealErrorFromService(errorCode);
		expect(result).toBeTruthy();
	});

	it('should return true when error code is undefined', async () => {
		const errorCode = undefined;
		const result = isRealErrorFromService(errorCode);
		expect(result).toBeTruthy();
	});

	it('should return false for 401 or 403 error', async () => {
		let errorCode = 401;

		let result = isRealErrorFromService(errorCode);
		expect(result).toBeFalsy();

		errorCode = 403;
		result = isRealErrorFromService(errorCode);
		expect(result).toBeFalsy();
	});
});

describe('readyState', () => {
	it('keeps positive reactions without changing the original array', () => {
		const positive = {
			ari: 'ari',
			containerAri: 'container',
			emojiId: 'positive',
			count: 2,
			reacted: true,
		};
		const zero = { ...positive, emojiId: 'zero', count: 0 };
		const negative = { ...positive, emojiId: 'negative', count: -1 };
		const reactions = [zero, positive, negative];

		expect(readyState(reactions)).toEqual({ status: ReactionStatus.ready, reactions: [positive] });
		expect(reactions).toEqual([zero, positive, negative]);
		expect(readyState(reactions).reactions[0]).toBe(positive);
	});
});

it('creates a ready state for an empty reaction list', () => {
	expect(readyState([])).toEqual({ status: ReactionStatus.ready, reactions: [] });
});

it('matches only the exact emoji identifier', () => {
	const reaction = {
		ari: 'ari',
		containerAri: 'container',
		emojiId: 'emoji',
		count: 1,
		reacted: false,
	};
	expect(byEmojiId('emoji')(reaction)).toBe(true);
	expect(byEmojiId('other')(reaction)).toBe(false);
});

it('increments a reaction and marks it reacted without changing the original', () => {
	const reaction = {
		ari: 'ari',
		containerAri: 'container',
		emojiId: 'emoji',
		count: 2,
		reacted: false,
		users: [],
	};
	expect(addOne(reaction)).toEqual({ ...reaction, count: 3, reacted: true });
	expect(reaction).toMatchObject({ count: 2, reacted: false, users: [] });
});

it('decrements a reaction and clears reacted without changing the original', () => {
	const reaction = {
		ari: 'ari',
		containerAri: 'container',
		emojiId: 'emoji',
		count: 1,
		reacted: true,
		users: [],
	};
	expect(removeOne(reaction)).toEqual({ ...reaction, count: 0, reacted: false });
	expect(reaction).toMatchObject({ count: 1, reacted: true, users: [] });
});

it('passes the matching reaction to its updater', () => {
	const reaction = {
		ari: 'ari',
		containerAri: 'container',
		emojiId: 'emoji',
		count: 1,
		reacted: false,
	};
	const updated = { ...reaction, count: 4 };
	const onUpdate = jest.fn();
	const updater = (current: typeof reaction) => {
		onUpdate(current);
		return updated;
	};
	expect(updateByEmojiId('emoji', updater)(reaction)).toBe(updated);
	expect(onUpdate).toHaveBeenCalledTimes(1);
	expect(onUpdate).toHaveBeenCalledWith(reaction);
});

it('replaces a matching reaction with the supplied summary', () => {
	const reaction = {
		ari: 'ari',
		containerAri: 'container',
		emojiId: 'emoji',
		count: 1,
		reacted: false,
	};
	const replacement = { ...reaction, count: 4, reacted: true };
	expect(updateByEmojiId('emoji', replacement)(reaction)).toBe(replacement);
});

it('preserves an unmatched reaction without invoking the updater', () => {
	const reaction = {
		ari: 'ari',
		containerAri: 'container',
		emojiId: 'emoji',
		count: 1,
		reacted: false,
	};
	const updater = jest.fn();
	expect(updateByEmojiId('other', updater)(reaction)).toBe(reaction);
	expect(updater).not.toHaveBeenCalled();
});

it('returns undefined when a matching updater does not return a summary', () => {
	const reaction = {
		ari: 'ari',
		containerAri: 'container',
		emojiId: 'emoji',
		count: 1,
		reacted: false,
	};
	expect(updateByEmojiId('emoji', () => undefined)(reaction)).toBeUndefined();
});

it('sorts reactions by descending count when no previous list exists', () => {
	const first = {
		ari: 'ari',
		containerAri: 'container',
		emojiId: 'first',
		count: 1,
		reacted: false,
	};
	const second = { ...first, emojiId: 'second', count: 3 };
	const third = { ...first, emojiId: 'third', count: 2 };
	expect([first, second, third].sort(getReactionsSortFunction())).toEqual([second, third, first]);
});

it('sorts by relevance when the previous reaction list is empty', () => {
	const low = { ari: 'ari', containerAri: 'container', emojiId: 'low', count: 1, reacted: false };
	const high = { ...low, emojiId: 'high', count: 4 };
	expect([low, high].sort(getReactionsSortFunction([]))).toEqual([high, low]);
});

it('breaks equal-count ties by emoji identifier', () => {
	const first = { ari: 'ari', containerAri: 'container', emojiId: 'a', count: 1, reacted: false };
	const second = { ...first, emojiId: 'b' };
	expect([second, first].sort(getReactionsSortFunction())).toEqual([first, second]);
});

it('preserves previous positions even when reaction counts change', () => {
	const first = {
		ari: 'ari',
		containerAri: 'container',
		emojiId: 'first',
		count: 1,
		reacted: false,
	};
	const second = { ...first, emojiId: 'second', count: 9 };
	expect([second, first].sort(getReactionsSortFunction([first, second]))).toEqual([first, second]);
});

it('places new emoji identifiers after reactions in the previous list', () => {
	const known = {
		ari: 'ari',
		containerAri: 'container',
		emojiId: 'known',
		count: 1,
		reacted: false,
	};
	const added = { ...known, emojiId: 'added', count: 9 };
	expect([added, known].sort(getReactionsSortFunction([known]))).toEqual([known, added]);
});

it('gives new reactions the same position when neither was previously present', () => {
	const known = {
		ari: 'ari',
		containerAri: 'container',
		emojiId: 'known',
		count: 1,
		reacted: false,
	};
	const first = { ...known, emojiId: 'first' };
	const second = { ...known, emojiId: 'second', count: 9 };
	expect(getReactionsSortFunction([known])(first, second)).toBe(0);
});

it('concatenates ARI groups without changing either input', () => {
	const first = ['first'];
	const second = ['second', 'third'];
	expect(flattenAris(first, second)).toEqual(['first', 'second', 'third']);
	expect(first).toEqual(['first']);
	expect(second).toEqual(['second', 'third']);
});

it('treats a zero service error code as an unspecified error', () => {
	expect(isRealErrorFromService(0)).toBe(true);
});
