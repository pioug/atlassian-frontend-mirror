import * as sinon from 'sinon';

import { Gateway } from '../../../../api/internal/Gateway';
import { UsageFrequencyTracker } from '../../../../api/internal/UsageFrequencyTracker';
import type { EmojiDescription } from '../../../../types';
import type DuplicateLimitedQueue from '../../../../util/DuplicateLimitedQueue';
import { grinEmoji, generateSkinVariation } from '../../_test-data';

/**
 * Extend the UsageFrequencyTracker to provide access to its queue for mocking in tests.
 */
class TestUsageFrequencyTracker extends UsageFrequencyTracker {
	constructor(queue: DuplicateLimitedQueue<string>) {
		super();
		this.queue = queue;
	}
}

describe('UsageFrequencyTracker', () => {
	describe('Gateway', () => {
		it('should not accept a maximum of less than 1', () => {
			expect(() => new Gateway(0)).toThrow(RangeError);
		});

		it('should allow work when none in-flight', (done) => {
			const gateway = new Gateway(1);
			expect(
				gateway.submit(async () => {
					// Gateway internally invokes the submit callback via a setTimeout which runs on the next tick in the event loop.
					// To avoid an Invariation Violation in React we use async/await to ensure the test suit hasn't dismounted
					// before the callback is triggered.
					done();
				}),
			).toEqual(true);
		});

		it('should prevent work when too much in flight', (done) => {
			const queueSize = 2;
			let doneCounter = 0;
			const doneCollector = async () => {
				doneCounter++;
				if (doneCounter >= queueSize) {
					// Gateway internally invokes the submit callback via a setTimeout which runs on the next tick in the event loop.
					// To avoid an Invariation Violation in React we use async/await to ensure the test suit hasn't dismounted
					// before the callback is triggered.
					done();
				} else {
					await Promise.resolve();
				}
			};

			const gateway = new Gateway(queueSize);
			expect(
				gateway.submit(async () => {
					await doneCollector();
				}),
			).toEqual(true);
			expect(
				gateway.submit(async () => {
					await doneCollector();
				}),
			).toEqual(true);

			expect(
				gateway.submit(async () => {
					await doneCollector();
				}),
			).toEqual(false);
		});

		it('should allow more work once in-flight work completes', async () => {
			const queueSize = 2;
			let completedCounter = 0;

			const completeCollector = () => {
				completedCounter++;
			};

			const gateway = new Gateway(queueSize);
			expect(
				gateway.submit(() => {
					completeCollector();
				}),
			).toEqual(true);
			expect(
				gateway.submit(() => {
					completeCollector();
				}),
			).toEqual(true);

			expect(
				gateway.submit(() => {
					completeCollector();
				}),
			).toEqual(false);

			// now delay, and periodically check if the queued work has had a chance to complete before asserting
			// that more can be queued.
			await new Promise<void>((resolve) => {
				const intervalId = window.setInterval(() => {
					if (completedCounter > 0) {
						clearInterval(intervalId);
						expect(
							gateway.submit(() => {
								completeCollector();
							}),
						).toEqual(true);
						resolve();
					}
				}, 50);
				// Gateway internally invokes the submit callback via a setTimeout which runs on the next tick in the event loop.
				// To avoid an Invariation Violation in React we use async/await to ensure the test suit hasn't dismounted
				// before the callback is triggered.
			});
		});
	});

	describe('UsageFrequencyTracker', () => {
		let mockQueue: DuplicateLimitedQueue<string>;
		let mockEnqueue: sinon.SinonStub;
		let mockClear: sinon.SinonSpy;

		// delay and periodically check if mockEnqueue has been called
		const waitForEnqueue = (testCompleter: () => void, assertions?: () => void) => {
			// now delay, and periodically check if the work has completed.
			const intervalId = window.setInterval(() => {
				if (mockEnqueue.called) {
					clearInterval(intervalId);
					if (assertions) {
						assertions();
					}
					testCompleter();
				}
			}, 50);
		};

		beforeEach(() => {
			mockQueue = {} as DuplicateLimitedQueue<string>;
			mockEnqueue = sinon.stub();
			mockClear = sinon.spy();
			mockQueue.enqueue = mockEnqueue;
			mockQueue.clear = mockClear;
		});

		it('should do work asynchronously', (done) => {
			const tracker = new TestUsageFrequencyTracker(mockQueue);

			tracker.recordUsage(grinEmoji);
			expect(mockEnqueue.called).toEqual(false);

			// now delay, and periodically check if the work has completed.
			waitForEnqueue(done);
		});

		it('should record base emoji not skin tone variation', (done) => {
			const tracker = new TestUsageFrequencyTracker(mockQueue);
			const skinToneEmoji = generateSkinVariation(grinEmoji, 3);
			tracker.recordUsage(skinToneEmoji);

			waitForEnqueue(done, () => {
				expect(mockEnqueue.calledWith(grinEmoji.id)).toEqual(true);
			});
		});

		it('should clear the queue', () => {
			const tracker = new TestUsageFrequencyTracker(mockQueue);
			tracker.clear();
			expect(mockClear.calledOnce).toEqual(true);
		});
	});

	describe('recording and ordering usage', () => {
		const storageKey = 'fabric.emoji.lastUsed';
		const emojiWithId = (id: string): EmojiDescription => ({
			id,
			shortName: `:${id}:`,
			type: 'STANDARD',
			category: 'PEOPLE',
			representation: undefined,
			searchable: true,
		});
		const recordAndFlush = (tracker: UsageFrequencyTracker, ...emojis: EmojiDescription[]) => {
			emojis.forEach((emoji) => {
				tracker.recordUsage(emoji);
				jest.runOnlyPendingTimers();
			});
		};

		beforeEach(() => {
			window.localStorage.removeItem(storageKey);
			jest.useFakeTimers();
		});

		afterEach(() => {
			jest.clearAllTimers();
			jest.useRealTimers();
			window.localStorage.removeItem(storageKey);
		});

		describe('without storage', () => {
			it('should return an empty order when nothing has been recorded', () => {
				expect(new UsageFrequencyTracker(false).getOrder()).toEqual([]);
			});

			it('should not reflect a usage in the order until the asynchronous work has run', () => {
				const tracker = new UsageFrequencyTracker(false);

				tracker.recordUsage(emojiWithId('wave'));
				expect(tracker.getOrder()).toEqual([]);

				jest.runOnlyPendingTimers();
				expect(tracker.getOrder()).toEqual(['wave']);
			});

			it('should order emoji ids from most used to least used', () => {
				const tracker = new UsageFrequencyTracker(false);
				const once = emojiWithId('once');
				const twice = emojiWithId('twice');
				const thrice = emojiWithId('thrice');

				recordAndFlush(tracker, once, thrice, twice, thrice, twice, thrice);

				expect(tracker.getOrder()).toEqual(['thrice', 'twice', 'once']);
			});

			it('should not record an emoji without an id', () => {
				const tracker = new UsageFrequencyTracker(false);
				const { id, ...emojiWithoutId } = emojiWithId('no-id');

				tracker.recordUsage(emojiWithoutId);
				tracker.recordUsage({ ...emojiWithoutId, id: '' });

				expect(jest.getTimerCount()).toBe(0);
				jest.runOnlyPendingTimers();
				expect(tracker.getOrder()).toEqual([]);
			});

			it('should count every skin tone variation as a usage of the base emoji', () => {
				const tracker = new UsageFrequencyTracker(false);
				const other = emojiWithId('other');

				recordAndFlush(
					tracker,
					other,
					other,
					generateSkinVariation(grinEmoji, 1),
					generateSkinVariation(grinEmoji, 4),
					grinEmoji,
				);

				expect(tracker.getOrder()).toEqual([grinEmoji.id, 'other']);
			});

			it('should drop usages recorded while ten are already waiting to be processed', () => {
				const tracker = new UsageFrequencyTracker(false);

				for (let i = 1; i <= 12; i++) {
					tracker.recordUsage(emojiWithId(`emoji-${i}`));
				}
				jest.runOnlyPendingTimers();

				const order = tracker.getOrder();
				expect(order).toHaveLength(10);
				expect(order).toContain('emoji-10');
				expect(order).not.toContain('emoji-11');
				expect(order).not.toContain('emoji-12');
			});

			it('should record usages again once the waiting ones have been processed', () => {
				const tracker = new UsageFrequencyTracker(false);

				for (let i = 1; i <= 11; i++) {
					tracker.recordUsage(emojiWithId(`emoji-${i}`));
				}
				jest.runOnlyPendingTimers();
				recordAndFlush(tracker, emojiWithId('emoji-11'), emojiWithId('emoji-11'));

				expect(tracker.getOrder()[0]).toEqual('emoji-11');
				expect(tracker.getOrder()).toHaveLength(11);
			});

			it('should forget all usage when cleared', () => {
				const tracker = new UsageFrequencyTracker(false);
				recordAndFlush(tracker, emojiWithId('wave'), emojiWithId('grin'));

				tracker.clear();

				expect(tracker.getOrder()).toEqual([]);
			});

			it('should neither read from nor write to local storage', () => {
				window.localStorage.setItem(storageKey, JSON.stringify(['stored']));
				const tracker = new UsageFrequencyTracker(false);

				expect(tracker.getOrder()).toEqual([]);

				recordAndFlush(tracker, emojiWithId('wave'));

				expect(tracker.getOrder()).toEqual(['wave']);
				expect(window.localStorage.getItem(storageKey)).toEqual(JSON.stringify(['stored']));
			});

			it('should keep usage separate between trackers', () => {
				const first = new UsageFrequencyTracker(false);
				const second = new UsageFrequencyTracker(false);

				recordAndFlush(first, emojiWithId('wave'));

				expect(first.getOrder()).toEqual(['wave']);
				expect(second.getOrder()).toEqual([]);
			});
		});

		describe('with local storage', () => {
			it('should persist recorded usage to local storage by default', () => {
				const tracker = new UsageFrequencyTracker();

				recordAndFlush(tracker, emojiWithId('wave'), emojiWithId('grin'), emojiWithId('wave'));

				expect(JSON.parse(window.localStorage.getItem(storageKey) as string)).toEqual([
					'wave',
					'grin',
					'wave',
				]);
			});

			it('should persist the base emoji id for a skin tone variation', () => {
				const tracker = new UsageFrequencyTracker(true);

				recordAndFlush(tracker, generateSkinVariation(grinEmoji, 2));

				expect(JSON.parse(window.localStorage.getItem(storageKey) as string)).toEqual([
					grinEmoji.id,
				]);
			});

			it('should restore previously stored usage in a new tracker', () => {
				recordAndFlush(
					new UsageFrequencyTracker(),
					emojiWithId('grin'),
					emojiWithId('wave'),
					emojiWithId('wave'),
				);

				expect(new UsageFrequencyTracker().getOrder()).toEqual(['wave', 'grin']);
			});

			it('should start empty when the stored usage can not be parsed', () => {
				window.localStorage.setItem(storageKey, '{not json');

				const tracker = new UsageFrequencyTracker();

				expect(tracker.getOrder()).toEqual([]);
				recordAndFlush(tracker, emojiWithId('wave'));
				expect(tracker.getOrder()).toEqual(['wave']);
			});

			it('should remove the stored usage when cleared', () => {
				const tracker = new UsageFrequencyTracker();
				recordAndFlush(tracker, emojiWithId('wave'));

				tracker.clear();

				expect(tracker.getOrder()).toEqual([]);
				expect(window.localStorage.getItem(storageKey)).toBeNull();
				expect(new UsageFrequencyTracker().getOrder()).toEqual([]);
			});
		});

		describe('when local storage is not available', () => {
			let TrackerWithoutStorage: typeof UsageFrequencyTracker;

			beforeEach(() => {
				jest.isolateModules(() => {
					jest.doMock('../../../../util/storage-available', () => ({
						__esModule: true,
						default: () => false,
					}));
					TrackerWithoutStorage =
						require('../../../../api/internal/UsageFrequencyTracker').UsageFrequencyTracker;
				});
			});

			afterEach(() => {
				jest.dontMock('../../../../util/storage-available');
			});

			it('should track usage in memory only, even when storage use is requested', () => {
				window.localStorage.setItem(storageKey, JSON.stringify(['stored']));
				const tracker = new TrackerWithoutStorage(true);

				expect(tracker.getOrder()).toEqual([]);

				tracker.recordUsage(emojiWithId('wave'));
				jest.runOnlyPendingTimers();

				expect(tracker.getOrder()).toEqual(['wave']);
				expect(window.localStorage.getItem(storageKey)).toEqual(JSON.stringify(['stored']));
			});

			it('should not touch local storage when cleared', () => {
				window.localStorage.setItem(storageKey, JSON.stringify(['stored']));
				const tracker = new TrackerWithoutStorage();

				tracker.clear();

				expect(window.localStorage.getItem(storageKey)).toEqual(JSON.stringify(['stored']));
			});
		});
	});
});
