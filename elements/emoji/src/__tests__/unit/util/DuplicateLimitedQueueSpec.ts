import * as sinon from 'sinon';

import DuplicateLimitedQueue from '../../../util/DuplicateLimitedQueue';
import StoredDuplicateLimitedQueue, {
	type StoredQueueOptions,
} from '../../../util/StoredDuplicateLimitedQueue';

describe('DuplicateLimitedQueue', () => {
	describe('initialisation', () => {
		it('should throw for illegal constructor parameters', () => {
			expect(
				() =>
					new DuplicateLimitedQueue<string>({
						maxDuplicates: 0,
						minUniqueItems: 2,
					}),
			).toThrow(RangeError);
			expect(
				() =>
					new DuplicateLimitedQueue<string>({
						maxDuplicates: 3,
						minUniqueItems: 0,
					}),
			).toThrow(RangeError);
		});

		it('should behave correctly when empty', () => {
			const queue = new DuplicateLimitedQueue<string>({
				maxDuplicates: 10,
				minUniqueItems: 5,
			});
			const items = queue.getItemsOrderedByDuplicateCount();
			// eslint-disable-next-line
			expect(items).toHaveLength(0);
		});

		it('should empty on clear', () => {
			const queue = new DuplicateLimitedQueue<string>({
				maxDuplicates: 10,
				minUniqueItems: 5,
			});
			queue.enqueue('monkey trousers');
			expect(queue.getItemsOrderedByDuplicateCount()).toHaveLength(1);
			queue.clear();
			expect(queue.getItemsOrderedByDuplicateCount()).toHaveLength(0);
		});
	});

	describe('limits', () => {
		it('should respect maximum size for unique set of items', () => {
			const itemsToAdd = ['Dopey', 'Bashful', 'Sneezy', 'Grumpy', 'Sleepy', 'Doc', 'Happy'];
			const queue = new DuplicateLimitedQueue<string>({
				maxDuplicates: 3,
				minUniqueItems: 2,
			}); /// queue size of 6
			itemsToAdd.slice(0, 6).map((value) => queue.enqueue(value));

			let queuedItems = queue.getItemsOrderedByDuplicateCount();
			expect(queuedItems).toHaveLength(6);
			expect(queuedItems).toEqual(itemsToAdd.slice(0, 6));

			// add one more item and 'Dopey' should be evicted
			// @ts-expect-error - TS2345 - Value may be undefined.
			queue.enqueue(itemsToAdd[6]);
			queuedItems = queue.getItemsOrderedByDuplicateCount();
			expect(queuedItems).toHaveLength(6);
			expect(queuedItems).toEqual(itemsToAdd.slice(1, 7));
		});

		it('should respect maximum size of one', () => {
			const queue = new DuplicateLimitedQueue<string>({
				maxDuplicates: 1,
				minUniqueItems: 1,
			}); /// queue size of 1
			queue.enqueue('apple');
			queue.enqueue('banana');

			let queuedItems = queue.getItemsOrderedByDuplicateCount();
			expect(queuedItems).toHaveLength(1);
			expect(queuedItems[0]).toEqual('banana');

			queue.enqueue('pear');
			queuedItems = queue.getItemsOrderedByDuplicateCount();
			expect(queuedItems).toHaveLength(1);
			expect(queuedItems[0]).toEqual('pear');
		});

		it('should respect maximum duplicate size', () => {
			const itemsToAdd = ['b', 'a', 'a', 'a', 'c', 'c'];

			const queue = new DuplicateLimitedQueue<string>({
				maxDuplicates: 3,
				minUniqueItems: 2,
			});
			itemsToAdd.map((value) => queue.enqueue(value));

			let queuedItems = queue.getItemsOrderedByDuplicateCount();
			expect(queuedItems).toHaveLength(3);
			expect(queuedItems.sort()).toEqual(['a', 'b', 'c']);

			// add one more 'a'. 'b' should not be evicted.
			queue.enqueue('a');
			queuedItems = queue.getItemsOrderedByDuplicateCount();
			expect(queuedItems).toHaveLength(3);
			expect(queuedItems.sort()).toEqual(['a', 'b', 'c']);

			// add one more 'c'. 'b' should now be evicted
			queue.enqueue('c');
			queuedItems = queue.getItemsOrderedByDuplicateCount();
			expect(queuedItems).toHaveLength(2);
			expect(queuedItems.sort()).toEqual(['a', 'c']);
		});
	});

	describe('ordering', () => {
		it('should order most duplicated items first', () => {
			const itemsToAdd = ['b', 'a', 'a', 'a', 'c', 'c', 'd'];

			const queue = new DuplicateLimitedQueue<string>({
				maxDuplicates: 3,
				minUniqueItems: 3,
			});
			itemsToAdd.map((value) => queue.enqueue(value));

			let queuedItems = queue.getItemsOrderedByDuplicateCount();
			expect(queuedItems).toHaveLength(4);
			expect(queuedItems[0]).toEqual('a');
			expect(queuedItems[1]).toEqual('c');

			let equalFrequencyItems = ['b', 'd'];
			// @ts-expect-error - TS2345 - Value may be undefined.
			expect(equalFrequencyItems.indexOf(queuedItems[2])).not.toEqual(-1);

			// removed the item we just matched
			equalFrequencyItems = equalFrequencyItems.filter((value) => value !== queuedItems[2]);
			expect(queuedItems[3]).toEqual(equalFrequencyItems[0]);
		});

		it('should re-order when some item becomes more duplicated', () => {
			const itemsToAdd = ['b', 'a', 'a', 'c'];

			const queue = new DuplicateLimitedQueue<string>({
				maxDuplicates: 4,
				minUniqueItems: 3,
			});
			itemsToAdd.map((value) => queue.enqueue(value));

			let queuedItems = queue.getItemsOrderedByDuplicateCount();
			expect(queuedItems).toHaveLength(3);
			expect(queuedItems[0]).toEqual('a');

			queue.enqueue('c');
			queue.enqueue('c');

			queuedItems = queue.getItemsOrderedByDuplicateCount();
			expect(queuedItems).toHaveLength(3);
			expect(queuedItems[0]).toEqual('c');
			expect(queuedItems[1]).toEqual('a');
			expect(queuedItems[2]).toEqual('b');
		});

		it('should drop an item from the ordering once its last copy is evicted', () => {
			const queue = new DuplicateLimitedQueue<string>({
				maxDuplicates: 2,
				minUniqueItems: 2,
			}); // queue size of 4
			['a', 'b', 'b', 'c', 'c'].map((value) => queue.enqueue(value));

			expect(queue.getItemsOrderedByDuplicateCount()).toEqual(['b', 'c']);
		});

		it('should lower the rank of an item when one of its copies is evicted', () => {
			const queue = new DuplicateLimitedQueue<string>({
				maxDuplicates: 2,
				minUniqueItems: 2,
			}); // queue size of 4
			['a', 'a', 'b', 'c'].map((value) => queue.enqueue(value));
			expect(queue.getItemsOrderedByDuplicateCount()[0]).toEqual('a');

			// the queue is full, so the oldest 'a' is evicted to make room and 'c' becomes the most duplicated
			queue.enqueue('c');

			const queuedItems = queue.getItemsOrderedByDuplicateCount();
			expect(queuedItems).toHaveLength(3);
			expect(queuedItems[0]).toEqual('c');
			expect(queuedItems.slice(1).sort()).toEqual(['a', 'b']);
		});
	});

	describe('constructor validation', () => {
		it('should explain that maxDuplicates must be at least 1', () => {
			expect(
				() => new DuplicateLimitedQueue<string>({ maxDuplicates: 0, minUniqueItems: 2 }),
			).toThrow('The maxDuplicates option must be at least 1');
		});

		it('should explain that minUniqueItems must be at least 1', () => {
			expect(
				() => new DuplicateLimitedQueue<string>({ maxDuplicates: 3, minUniqueItems: 0 }),
			).toThrow('The minUniqueItems option must be at least 1');
		});

		it('should throw for negative options', () => {
			expect(
				() => new DuplicateLimitedQueue<string>({ maxDuplicates: -1, minUniqueItems: 2 }),
			).toThrow(RangeError);
			expect(
				() => new DuplicateLimitedQueue<string>({ maxDuplicates: 3, minUniqueItems: -1 }),
			).toThrow(RangeError);
		});

		it('should report the maxDuplicates problem first when both options are illegal', () => {
			expect(
				() => new DuplicateLimitedQueue<string>({ maxDuplicates: 0, minUniqueItems: 0 }),
			).toThrow('The maxDuplicates option must be at least 1');
		});

		it('should accept the minimum legal options', () => {
			expect(
				() => new DuplicateLimitedQueue<string>({ maxDuplicates: 1, minUniqueItems: 1 }),
			).not.toThrow();
		});
	});

	describe('clearing', () => {
		it('should forget previous duplicate counts after clear', () => {
			const queue = new DuplicateLimitedQueue<string>({
				maxDuplicates: 3,
				minUniqueItems: 3,
			});
			['a', 'a', 'a', 'b'].map((value) => queue.enqueue(value));
			queue.clear();

			['b', 'b', 'a'].map((value) => queue.enqueue(value));

			expect(queue.getItemsOrderedByDuplicateCount()).toEqual(['b', 'a']);
		});

		it('should allow clearing an empty queue', () => {
			const queue = new DuplicateLimitedQueue<string>({
				maxDuplicates: 3,
				minUniqueItems: 3,
			});

			queue.clear();

			expect(queue.getItemsOrderedByDuplicateCount()).toEqual([]);
		});
	});

	describe('item types', () => {
		it('should evict falsy items like any other item', () => {
			const queue = new DuplicateLimitedQueue<number>({
				maxDuplicates: 1,
				minUniqueItems: 2,
			}); // queue size of 2
			[0, 1, 2].map((value) => queue.enqueue(value));

			expect(queue.getItemsOrderedByDuplicateCount()).toEqual([1, 2]);
		});

		it('should count duplicates of falsy items', () => {
			const queue = new DuplicateLimitedQueue<string>({
				maxDuplicates: 3,
				minUniqueItems: 2,
			});
			['a', '', ''].map((value) => queue.enqueue(value));

			expect(queue.getItemsOrderedByDuplicateCount()).toEqual(['', 'a']);
		});

		it('should treat objects as duplicates only when they are the same instance', () => {
			const first = { id: 'a' };
			const lookalike = { id: 'a' };
			const queue = new DuplicateLimitedQueue<{ id: string }>({
				maxDuplicates: 3,
				minUniqueItems: 2,
			});
			[lookalike, first, first].map((value) => queue.enqueue(value));

			const queuedItems = queue.getItemsOrderedByDuplicateCount();
			expect(queuedItems).toHaveLength(2);
			expect(queuedItems[0]).toBe(first);
			expect(queuedItems[1]).toBe(lookalike);
		});
	});

	describe('subclass access', () => {
		class ExposedQueue<T> extends DuplicateLimitedQueue<T> {
			addAll(items: T[]): void {
				this.bulkEnqueue(items);
			}

			rawItems(): T[] {
				return this.getItems();
			}
		}

		it('should return the stored items in insertion order, including duplicates', () => {
			const queue = new ExposedQueue<string>({ maxDuplicates: 3, minUniqueItems: 2 });
			['b', 'a', 'b'].map((value) => queue.enqueue(value));

			expect(queue.rawItems()).toEqual(['b', 'a', 'b']);
		});

		it('should return no stored items when empty', () => {
			const queue = new ExposedQueue<string>({ maxDuplicates: 3, minUniqueItems: 2 });

			expect(queue.rawItems()).toEqual([]);
		});

		it('should remove the earliest copy when the duplicate limit is exceeded', () => {
			const queue = new ExposedQueue<string>({ maxDuplicates: 2, minUniqueItems: 3 });
			['a', 'b', 'a', 'a'].map((value) => queue.enqueue(value));

			expect(queue.rawItems()).toEqual(['b', 'a', 'a']);
		});

		it('should remove the oldest item when the queue is full', () => {
			const queue = new ExposedQueue<string>({ maxDuplicates: 2, minUniqueItems: 2 }); // queue size of 4
			['a', 'b', 'c', 'd', 'e'].map((value) => queue.enqueue(value));

			expect(queue.rawItems()).toEqual(['b', 'c', 'd', 'e']);
		});

		it('should order items once after a bulk enqueue', () => {
			const queue = new ExposedQueue<string>({ maxDuplicates: 3, minUniqueItems: 3 });

			queue.addAll(['b', 'a', 'a', 'a', 'c', 'c']);

			expect(queue.getItemsOrderedByDuplicateCount()).toEqual(['a', 'c', 'b']);
			expect(queue.rawItems()).toEqual(['b', 'a', 'a', 'a', 'c', 'c']);
		});

		it('should apply the size and duplicate limits during a bulk enqueue', () => {
			const queue = new ExposedQueue<string>({ maxDuplicates: 2, minUniqueItems: 2 }); // queue size of 4

			queue.addAll(['a', 'a', 'a', 'b', 'c', 'd']);

			expect(queue.rawItems()).toEqual(['a', 'b', 'c', 'd']);
		});

		it('should leave the queue empty after a bulk enqueue of no items', () => {
			const queue = new ExposedQueue<string>({ maxDuplicates: 2, minUniqueItems: 2 });

			queue.addAll([]);

			expect(queue.rawItems()).toEqual([]);
			expect(queue.getItemsOrderedByDuplicateCount()).toEqual([]);
		});

		it('should add to existing items on a bulk enqueue', () => {
			const queue = new ExposedQueue<string>({ maxDuplicates: 3, minUniqueItems: 3 });
			queue.enqueue('a');

			queue.addAll(['b', 'b']);

			expect(queue.rawItems()).toEqual(['a', 'b', 'b']);
			expect(queue.getItemsOrderedByDuplicateCount()).toEqual(['b', 'a']);
		});

		it('should empty the stored items on clear', () => {
			const queue = new ExposedQueue<string>({ maxDuplicates: 3, minUniqueItems: 3 });
			queue.addAll(['a', 'b']);

			queue.clear();

			expect(queue.rawItems()).toEqual([]);
		});
	});
});

describe('StoredDuplicateLimitedQueue', () => {
	const storagePrefix = 'monkey.trousers';
	let mockStorage: Storage;
	let mockGetItem: sinon.SinonStub;
	let mockSetItem: sinon.SinonStub;
	let mockRemoveItem: sinon.SinonSpy;
	let queueOptions: StoredQueueOptions;

	beforeEach(() => {
		mockGetItem = sinon.stub();
		mockSetItem = sinon.stub();
		mockRemoveItem = sinon.spy();
		mockStorage = {} as Storage;
		mockStorage.getItem = mockGetItem;
		mockStorage.setItem = mockSetItem;
		mockStorage.removeItem = mockRemoveItem;

		queueOptions = {
			maxDuplicates: 4,
			minUniqueItems: 3,
			storage: mockStorage,
			storagePrefix: storagePrefix,
		};
	});

	describe('initialising empty', () => {
		it('should construct an empty queue when no data found in storage', () => {
			mockGetItem.returns(null);
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);
			expect(mockGetItem.calledWith(`${storagePrefix}.lastUsed`));
			expect(queue.getItemsOrderedByDuplicateCount()).toHaveLength(0);
		});

		it('should construct an empty queue when empty array found in storage', () => {
			mockGetItem.returns(JSON.stringify([]));
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);
			expect(mockGetItem.calledWith(`${storagePrefix}.lastUsed`));
			expect(queue.getItemsOrderedByDuplicateCount()).toHaveLength(0);
		});

		it('should construct an empty queue when wrong type of data found in storage', () => {
			const wrongData = new Map();
			wrongData.set(5, 10);
			mockGetItem.returns(JSON.stringify(wrongData));
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);
			expect(mockGetItem.calledWith(`${storagePrefix}.lastUsed`));
			expect(queue.getItemsOrderedByDuplicateCount()).toHaveLength(0);
		});

		it('should construct an empty queue when unparsable data found in storage', () => {
			mockGetItem.returns(' a "b:" ] c []');
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);
			expect(mockGetItem.calledWith(`${storagePrefix}.lastUsed`));
			expect(queue.getItemsOrderedByDuplicateCount()).toHaveLength(0);
		});
	});

	describe('loading initial data', () => {
		it('should load and reorder data', () => {
			const list = ['d', 'a', 'd', 'b', 'c', 'b', 'd', 'b', 'b', 'a'];
			mockGetItem.returns(JSON.stringify(list));
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);
			const orderedList = queue.getItemsOrderedByDuplicateCount();
			expect(orderedList).toHaveLength(4);
			expect(orderedList[0]).toEqual('b');
			expect(orderedList[1]).toEqual('d');
			expect(orderedList[2]).toEqual('a');
			expect(orderedList[3]).toEqual('c');
		});

		it('should load, reorder and discard excess data', () => {
			// our test queue is 12 long
			const list = ['Z', 'Y', 'X', 'W', 'V', 'U', 'T', 'S', 'R', 'Q', 'P', 'O', 'N', 'M', 'L'];
			mockGetItem.returns(JSON.stringify(list));
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);
			const orderedList = queue.getItemsOrderedByDuplicateCount();
			expect(orderedList).toHaveLength(12);
			expect(orderedList.sort()).toEqual([
				'L',
				'M',
				'N',
				'O',
				'P',
				'Q',
				'R',
				'S',
				'T',
				'U',
				'V',
				'W',
			]);
		});
	});

	describe('storage write', () => {
		it('should update storage for enqueue', () => {
			const list = ['a', 'b'];
			mockGetItem.returns(JSON.stringify(list));
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);

			queue.enqueue('c');
			expect(mockSetItem.callCount).toEqual(1);
			expect(mockSetItem.getCall(0).args[0]).toEqual(`${storagePrefix}.lastUsed`);
			expect(mockSetItem.getCall(0).args[1]).toEqual(JSON.stringify(['a', 'b', 'c']));
		});

		it('should fail silently when storage write fails', () => {
			const list = ['a', 'b'];
			mockGetItem.returns(JSON.stringify(list));
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);
			mockSetItem.throws(new Error('storage error'));

			queue.enqueue('c');
			expect(queue.getItemsOrderedByDuplicateCount()).toHaveLength(3);
			expect(queue.getItemsOrderedByDuplicateCount().sort()).toEqual(['a', 'b', 'c']);
		});
	});

	it('should clear local storage and the queue', () => {
		const list = ['a', 'b'];
		mockGetItem.returns(JSON.stringify(list));
		const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);
		expect(queue.getItemsOrderedByDuplicateCount()).toHaveLength(2);

		queue.clear();
		expect(queue.getItemsOrderedByDuplicateCount()).toHaveLength(0);
		expect(mockRemoveItem.calledOnce).toEqual(true);
	});

	describe('storage keys', () => {
		it('should read the stored queue from the prefixed key exactly once', () => {
			mockGetItem.returns(null);
			new StoredDuplicateLimitedQueue<string>(queueOptions);

			expect(mockGetItem.callCount).toEqual(1);
			expect(mockGetItem.getCall(0).args).toEqual([`${storagePrefix}.lastUsed`]);
		});

		it('should use the supplied prefix for the storage key', () => {
			mockGetItem.returns(null);
			const queue = new StoredDuplicateLimitedQueue<string>({
				...queueOptions,
				storagePrefix: 'another.prefix',
			});
			queue.enqueue('a');

			expect(mockGetItem.getCall(0).args).toEqual(['another.prefix.lastUsed']);
			expect(mockSetItem.getCall(0).args[0]).toEqual('another.prefix.lastUsed');
		});

		it('should remove the prefixed key on clear', () => {
			mockGetItem.returns(JSON.stringify(['a', 'b']));
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);

			queue.clear();

			expect(mockRemoveItem.callCount).toEqual(1);
			expect(mockRemoveItem.getCall(0).args).toEqual([`${storagePrefix}.lastUsed`]);
		});
	});

	describe('loading edge cases', () => {
		it('should construct an empty queue when an empty string is found in storage', () => {
			mockGetItem.returns('');
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);

			expect(queue.getItemsOrderedByDuplicateCount()).toEqual([]);
		});

		it.each([['null'], ['42'], ['"a string"'], ['{"a":1}']])(
			'should construct an empty queue when the stored JSON is %s rather than an array',
			(storedJson) => {
				mockGetItem.returns(storedJson);
				const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);

				expect(queue.getItemsOrderedByDuplicateCount()).toEqual([]);
			},
		);

		it('should not write to or remove from storage while loading', () => {
			mockGetItem.returns(JSON.stringify(['a', 'b', 'a']));
			new StoredDuplicateLimitedQueue<string>(queueOptions);

			expect(mockSetItem.callCount).toEqual(0);
			expect(mockRemoveItem.callCount).toEqual(0);
		});

		it('should still accept new items after failing to parse the stored data', () => {
			mockGetItem.returns(' a "b:" ] c []');
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);

			queue.enqueue('a');

			expect(queue.getItemsOrderedByDuplicateCount()).toEqual(['a']);
			expect(mockSetItem.getCall(0).args[1]).toEqual(JSON.stringify(['a']));
		});

		it('should throw for illegal queue options before reading storage', () => {
			expect(
				() => new StoredDuplicateLimitedQueue<string>({ ...queueOptions, maxDuplicates: 0 }),
			).toThrow(RangeError);
			expect(mockGetItem.callCount).toEqual(0);
		});
	});

	describe('persisting', () => {
		it('should save the whole queue on every enqueue', () => {
			mockGetItem.returns(null);
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);

			queue.enqueue('a');
			queue.enqueue('b');
			queue.enqueue('a');

			expect(mockSetItem.callCount).toEqual(3);
			expect(mockSetItem.getCall(0).args[1]).toEqual(JSON.stringify(['a']));
			expect(mockSetItem.getCall(1).args[1]).toEqual(JSON.stringify(['a', 'b']));
			expect(mockSetItem.getCall(2).args[1]).toEqual(JSON.stringify(['a', 'b', 'a']));
		});

		it('should not save items evicted by the duplicate limit', () => {
			mockGetItem.returns(JSON.stringify(['a', 'b', 'a', 'a', 'a']));
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);

			// a fifth 'a' exceeds maxDuplicates of 4, so the earliest 'a' is dropped
			queue.enqueue('a');

			expect(mockSetItem.getCall(0).args[1]).toEqual(JSON.stringify(['b', 'a', 'a', 'a', 'a']));
		});

		it('should not save items evicted by the size limit', () => {
			mockGetItem.returns(null);
			const queue = new StoredDuplicateLimitedQueue<string>({
				...queueOptions,
				maxDuplicates: 1,
				minUniqueItems: 2,
			});

			queue.enqueue('a');
			queue.enqueue('b');
			queue.enqueue('c');

			expect(mockSetItem.lastCall.args[1]).toEqual(JSON.stringify(['b', 'c']));
		});

		it('should keep saving on later enqueues after a storage write failure', () => {
			mockGetItem.returns(null);
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);
			mockSetItem.onFirstCall().throws(new Error('storage error'));

			queue.enqueue('a');
			queue.enqueue('b');

			expect(mockSetItem.callCount).toEqual(2);
			expect(mockSetItem.getCall(1).args[1]).toEqual(JSON.stringify(['a', 'b']));
		});

		it('should not save anything on clear', () => {
			mockGetItem.returns(JSON.stringify(['a', 'b']));
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);

			queue.clear();

			expect(mockSetItem.callCount).toEqual(0);
		});

		it('should save only items enqueued after a clear', () => {
			mockGetItem.returns(JSON.stringify(['a', 'b']));
			const queue = new StoredDuplicateLimitedQueue<string>(queueOptions);

			queue.clear();
			queue.enqueue('c');

			expect(mockSetItem.lastCall.args[1]).toEqual(JSON.stringify(['c']));
		});

		it('should restore the same queue from what a previous queue saved', () => {
			const stored = new Map<string, string>();
			const inMemoryStorage = {
				getItem: (key: string) => (stored.has(key) ? stored.get(key)! : null),
				setItem: (key: string, value: string) => {
					stored.set(key, value);
				},
				removeItem: (key: string) => {
					stored.delete(key);
				},
			} as Storage;
			const options = { ...queueOptions, storage: inMemoryStorage };
			const first = new StoredDuplicateLimitedQueue<string>(options);
			['b', 'a', 'a', 'c', 'c', 'c'].map((value) => first.enqueue(value));

			const second = new StoredDuplicateLimitedQueue<string>(options);

			expect(second.getItemsOrderedByDuplicateCount()).toEqual(['c', 'a', 'b']);
			expect(second.getItemsOrderedByDuplicateCount()).toEqual(
				first.getItemsOrderedByDuplicateCount(),
			);

			first.clear();
			const third = new StoredDuplicateLimitedQueue<string>(options);

			expect(third.getItemsOrderedByDuplicateCount()).toEqual([]);
		});
	});
});
