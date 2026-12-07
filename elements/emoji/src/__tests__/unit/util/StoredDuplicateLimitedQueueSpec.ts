import * as sinon from 'sinon';

import StoredDuplicateLimitedQueue, {
	type StoredQueueOptions,
} from '../../../util/StoredDuplicateLimitedQueue';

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
