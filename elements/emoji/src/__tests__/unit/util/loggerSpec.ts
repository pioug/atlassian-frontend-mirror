import logDebug, { enableLogger, enableStacktraces, logStacktrace } from '../../../util/logger';

describe('logger', () => {
	let consoleLogSpy: jest.SpyInstance;

	beforeEach(() => {
		consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
	});

	afterEach(() => {
		// The logger keeps module-level state, so reset it to its defaults
		enableLogger(false);
		enableStacktraces(false);
		consoleLogSpy.mockRestore();
	});

	describe('default export (debug)', () => {
		it('does not log by default', () => {
			logDebug('message', 1, 2);

			expect(consoleLogSpy).not.toHaveBeenCalled();
		});

		it('logs the message once the logger is enabled', () => {
			enableLogger(true);

			logDebug('message');

			expect(consoleLogSpy).toHaveBeenCalledTimes(1);
			expect(consoleLogSpy).toHaveBeenCalledWith('message');
		});

		it('forwards additional arguments to the console in order', () => {
			const details = { id: '1f600' };
			const error = new Error('boom');
			enableLogger(true);

			logDebug('message %s', 'arg', details, error);

			expect(consoleLogSpy).toHaveBeenCalledWith('message %s', 'arg', details, error);
		});

		it('logs non-string messages as-is', () => {
			const payload = { some: 'payload' };
			enableLogger(true);

			logDebug(payload);
			logDebug(undefined);

			expect(consoleLogSpy).toHaveBeenNthCalledWith(1, payload);
			expect(consoleLogSpy).toHaveBeenNthCalledWith(2, undefined);
		});

		it('stops logging once the logger is disabled again', () => {
			enableLogger(true);
			logDebug('first');
			enableLogger(false);
			logDebug('second');

			expect(consoleLogSpy).toHaveBeenCalledTimes(1);
			expect(consoleLogSpy).toHaveBeenCalledWith('first');
		});

		it('is not enabled by enabling stacktraces', () => {
			enableStacktraces(true);

			logDebug('message');

			expect(consoleLogSpy).not.toHaveBeenCalled();
		});
	});

	describe('logStacktrace', () => {
		it('does not log by default', () => {
			logStacktrace();

			expect(consoleLogSpy).not.toHaveBeenCalled();
		});

		it('logs a stack trace once stacktraces are enabled', () => {
			enableStacktraces(true);

			logStacktrace();

			expect(consoleLogSpy).toHaveBeenCalledTimes(1);
			const [stack] = consoleLogSpy.mock.calls[0];
			expect(typeof stack).toBe('string');
			expect(stack).toContain('Error');
			expect(stack).toContain('logStacktrace');
		});

		it('stops logging once stacktraces are disabled again', () => {
			enableStacktraces(true);
			logStacktrace();
			enableStacktraces(false);
			logStacktrace();

			expect(consoleLogSpy).toHaveBeenCalledTimes(1);
		});

		it('is not enabled by enabling the logger', () => {
			enableLogger(true);

			logStacktrace();

			expect(consoleLogSpy).not.toHaveBeenCalled();
		});
	});

	it('keeps the logger and stacktrace switches independent', () => {
		enableLogger(true);
		enableStacktraces(true);
		enableLogger(false);

		logDebug('message');
		logStacktrace();

		expect(consoleLogSpy).toHaveBeenCalledTimes(1);
		expect(consoleLogSpy).not.toHaveBeenCalledWith('message');
	});
});
