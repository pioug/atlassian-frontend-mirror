import { mockReactDomWarningGlobal, useFakeTimers } from '../__tests__/_testing-library';
import { batch, batchByKey } from './batched';

describe('batch', () => {
	const func = jest.fn();

	mockReactDomWarningGlobal();
	useFakeTimers();

	const batched = batch(func);

	it('should batch calls during the same cycle', () => {
		batched('abc');
		batched('123');

		jest.runAllTimers();

		expect(func).toHaveBeenCalledTimes(1);
		expect(func).toHaveBeenCalledWith([['abc'], ['123']]);
	});
});

describe('batchByKey', () => {
	const func = jest.fn();

	mockReactDomWarningGlobal();
	useFakeTimers(
		() => {},
		() => {
			func.mockClear();
		},
	);

	const batched = batchByKey(func);

	it('should batch based on the first argument', () => {
		batched('1', 'abc');
		batched('1', '123');

		jest.runAllTimers();

		expect(func).toHaveBeenCalledTimes(1);
		expect(func).toHaveBeenCalledWith('1', [['abc'], ['123']]);
	});

	it('should call twice for different keys', () => {
		batched('1', 'abc');
		batched('2', '123');

		jest.runAllTimers();

		expect(func).toHaveBeenCalledTimes(2);
		expect(func).toHaveBeenCalledWith('1', [['abc']]);

		expect(func).toHaveBeenCalledWith('2', [['123']]);
	});
});

it('does not invoke the batch callback synchronously', () => {
	jest.useFakeTimers();
	try {
		const callback = jest.fn();
		batch(callback)('first');
		expect(callback).not.toHaveBeenCalled();
		jest.runOnlyPendingTimers();
		expect(callback).toHaveBeenCalledWith([['first']]);
	} finally {
		jest.useRealTimers();
	}
});

it('preserves empty and multiple argument calls in order', () => {
	jest.useFakeTimers();
	try {
		const callback = jest.fn();
		const batched = batch<string>(callback);
		batched();
		batched('first', 'second');
		jest.runOnlyPendingTimers();
		expect(callback).toHaveBeenCalledTimes(1);
		expect(callback).toHaveBeenCalledWith([[], ['first', 'second']]);
	} finally {
		jest.useRealTimers();
	}
});

it('starts a fresh batch after the previous timer flushes', () => {
	jest.useFakeTimers();
	try {
		const callback = jest.fn();
		const batched = batch(callback);
		batched('first');
		jest.runOnlyPendingTimers();
		batched('second');
		expect(callback).toHaveBeenCalledTimes(1);
		jest.runOnlyPendingTimers();
		expect(callback).toHaveBeenCalledTimes(2);
		expect(callback).toHaveBeenNthCalledWith(1, [['first']]);
		expect(callback).toHaveBeenNthCalledWith(2, [['second']]);
	} finally {
		jest.useRealTimers();
	}
});

it('keeps independent batching functions separate', () => {
	jest.useFakeTimers();
	try {
		const first = jest.fn();
		const second = jest.fn();
		batch(first)('first');
		batch(second)('second');
		jest.runOnlyPendingTimers();
		expect(first).toHaveBeenCalledWith([['first']]);
		expect(second).toHaveBeenCalledWith([['second']]);
	} finally {
		jest.useRealTimers();
	}
});

it('defers keyed callbacks until the timer flushes', () => {
	jest.useFakeTimers();
	try {
		const callback = jest.fn();
		batchByKey(callback)('key', 'value');
		expect(callback).not.toHaveBeenCalled();
		jest.runOnlyPendingTimers();
		expect(callback).toHaveBeenCalledWith('key', [['value']]);
	} finally {
		jest.useRealTimers();
	}
});

it('preserves empty and multiple argument calls within a key', () => {
	jest.useFakeTimers();
	try {
		const callback = jest.fn();
		const batched = batchByKey<string>(callback);
		batched('key');
		batched('key', 'first', 'second');
		jest.runOnlyPendingTimers();
		expect(callback).toHaveBeenCalledTimes(1);
		expect(callback).toHaveBeenCalledWith('key', [[], ['first', 'second']]);
	} finally {
		jest.useRealTimers();
	}
});

it('starts a fresh keyed batch after its previous timer flushes', () => {
	jest.useFakeTimers();
	try {
		const callback = jest.fn();
		const batched = batchByKey(callback);
		batched('key', 'first');
		jest.runOnlyPendingTimers();
		batched('key', 'second');
		expect(callback).toHaveBeenCalledTimes(1);
		jest.runOnlyPendingTimers();
		expect(callback).toHaveBeenCalledTimes(2);
		expect(callback).toHaveBeenNthCalledWith(1, 'key', [['first']]);
		expect(callback).toHaveBeenNthCalledWith(2, 'key', [['second']]);
	} finally {
		jest.useRealTimers();
	}
});
