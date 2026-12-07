import DuplicateLimitedQueue from '../../../util/DuplicateLimitedQueue';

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
