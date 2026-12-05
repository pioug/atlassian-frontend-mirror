import React, { type ReactNode } from 'react';

import { AUTO_DISMISS_SECONDS } from '@atlaskit/flag/auto-dismiss-flag';
import Flag from '@atlaskit/flag/flag';
import { screen } from '@atlassian/testing-library/screen';
import { act } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';
import { waitFor } from '@atlassian/testing-library/wait-for';

import { _resetFlagsForTesting, showFlag, showFlagContent } from '../index';

jest.mock('../../common/ai-prism', () => ({
	__esModule: true,
	default: ({ children }: { children: ReactNode }) => children,
}));

const FLAG_GROUP_MOUNT_POINT_ID = 'smart-link-flags-mount';

describe('showFlag (module-level singleton)', () => {
	beforeEach(() => {
		act(() => {
			_resetFlagsForTesting();
		});
	});

	afterEach(() => {
		act(() => {
			_resetFlagsForTesting();
		});
	});

	it('creates the flag group container on first call', () => {
		expect(document.getElementById(FLAG_GROUP_MOUNT_POINT_ID)).toBeNull();

		act(() => {
			showFlag({ id: 'flag-1', title: 'Hello' });
		});

		expect(document.getElementById(FLAG_GROUP_MOUNT_POINT_ID)).not.toBeNull();
	});

	it('renders a flag with the given title', async () => {
		act(() => {
			showFlag({ id: 'flag-1', title: 'Test Flag' });
		});

		// The first showFlag defers renderToRoot via setTimeout(0) so that
		// ExitingPersistence's useEffect can flip appear=false→true first.
		// Use findByText (async) which waits for the deferred render.
		expect(await screen.findByText('Test Flag')).toBeInTheDocument();
	});

	it('renders multiple flags', async () => {
		act(() => {
			showFlag({ id: 'flag-1', title: 'First Flag' });
		});
		act(() => {
			showFlag({ id: 'flag-2', title: 'Second Flag' });
		});

		expect(await screen.findByText('First Flag')).toBeInTheDocument();
		expect(screen.getByText('Second Flag')).toBeInTheDocument();
	});

	it('replaces a flag with the same id', async () => {
		act(() => {
			showFlag({ id: 'flag-1', title: 'Original' });
		});
		expect(await screen.findByText('Original')).toBeInTheDocument();

		act(() => {
			showFlag({ id: 'flag-1', title: 'Replaced' });
		});

		expect(await screen.findByText('Replaced')).toBeInTheDocument();
		expect(screen.queryByText('Original')).not.toBeInTheDocument();
	});

	it('notifies a regular flag once when it automatically dismisses', async () => {
		jest.useFakeTimers();
		const onDismissed = jest.fn();
		try {
			act(() => showFlag({ id: 'legacy-success', title: 'Connected', onDismissed }));
			act(() => jest.advanceTimersByTime(1));
			expect(screen.getByText('Connected')).toBeInTheDocument();

			act(() => jest.advanceTimersByTime(AUTO_DISMISS_SECONDS * 1000));

			expect(onDismissed).toHaveBeenCalledTimes(1);
			await waitFor(() => expect(screen.queryByText('Connected')).not.toBeInTheDocument());
		} finally {
			act(() => _resetFlagsForTesting());
			jest.useRealTimers();
		}
	});

	it('updates custom content in place and reports only a user dismissal', async () => {
		const user = userEvent.setup();
		const previousDismiss = jest.fn();
		const currentDismiss = jest.fn();
		const register = (title: string, onDismiss: () => void) =>
			showFlagContent({
				id: 'custom',
				content: <Flag id="custom" icon={<span />} title={title} testId="custom" />,
				onDismiss,
			});

		act(() => showFlag({ id: 'older', title: 'Earlier notification' }));
		const sibling = await screen.findByText('Earlier notification');
		act(() => {
			register('Pending', previousDismiss);
		});
		const flag = await screen.findByTestId('custom');
		act(() => {
			register('Updated', currentDismiss);
		});
		expect(screen.getByTestId('custom')).toBe(flag);
		expect(flag).toHaveTextContent('Updated');
		await user.click(screen.getByTestId('custom-dismiss'));
		await waitFor(() => expect(flag).not.toBeInTheDocument());
		expect(currentDismiss).toHaveBeenCalledTimes(1);
		expect(previousDismiss).not.toHaveBeenCalled();
		expect(screen.getByText('Earlier notification')).toBe(sibling);

		let unregister: () => void;
		act(() => {
			unregister = register('Temporary', currentDismiss);
		});
		await screen.findByText('Temporary');
		act(() => unregister());
		await waitFor(() => expect(screen.queryByText('Temporary')).not.toBeInTheDocument());
		expect(currentDismiss).toHaveBeenCalledTimes(1);
	});

	it('assigns a random id when none is provided', () => {
		act(() => {
			showFlag({ title: 'No ID Flag' });
		});

		expect(document.getElementById(FLAG_GROUP_MOUNT_POINT_ID)).not.toBeNull();
	});

	it('reuses the existing container on subsequent calls', () => {
		act(() => {
			showFlag({ id: 'flag-1', title: 'First' });
		});
		const container1 = document.getElementById(FLAG_GROUP_MOUNT_POINT_ID);

		act(() => {
			showFlag({ id: 'flag-2', title: 'Second' });
		});
		const container2 = document.getElementById(FLAG_GROUP_MOUNT_POINT_ID);

		expect(container1).toBe(container2);
		expect(document.querySelectorAll(`#${FLAG_GROUP_MOUNT_POINT_ID}`).length).toBe(1);
	});
});
