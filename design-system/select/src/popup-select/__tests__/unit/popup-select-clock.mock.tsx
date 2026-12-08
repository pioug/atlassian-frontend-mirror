import { act } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

const focusFixupDelayMs = 16;

export function installPopoverClock(): ReturnType<typeof userEvent.setup> {
	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	return userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
}

export async function settlePopover(): Promise<void> {
	await act(async () => {
		// Run queued toggle and dismissal tasks first. The top-layer polyfill runs its
		// focus fixup one frame later using a timer.
		await jest.advanceTimersByTimeAsync(0);
		await jest.advanceTimersByTimeAsync(focusFixupDelayMs);
	});
}
