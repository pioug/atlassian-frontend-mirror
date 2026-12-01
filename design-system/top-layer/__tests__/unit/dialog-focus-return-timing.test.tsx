import React, { type ReactNode, useEffect } from 'react';

import { screen } from '@atlassian/testing-library/screen';
import { act, render } from '@atlassian/testing-library/testing-library/react';

import { Dialog } from '../../src/dialog/dialog-content';

/**
 * Smoke tests: a modal `Dialog` returns focus to its opener in a microtask after the commit that
 * hides it, so React sees the focus return. The browser tests are in
 * `__tests__/playwright/dialog-focus-return-timing.spec.tsx`.
 */

// A `Dialog` returns focus in a microtask after the React commit that hides it.
async function flushFocusReturn(): Promise<void> {
	await act(async () => {
		await Promise.resolve();
	});
}

// An opener that counts its React `onFocus` calls.
function Opener({ onFocus }: { onFocus: () => void }): ReactNode {
	return (
		<button type="button" onFocus={onFocus}>
			Opener
		</button>
	);
}

function FocusOtherOnUnmount(): ReactNode {
	useEffect(
		() => () => {
			screen.getByRole('button', { name: 'Other' }).focus();
		},
		[],
	);
	return null;
}

function Page({
	isMounted = true,
	isOpen,
	onOpenerFocus,
	children,
}: {
	isMounted?: boolean;
	isOpen: boolean;
	onOpenerFocus: () => void;
	children?: ReactNode;
}): ReactNode {
	return (
		<>
			<Opener onFocus={onOpenerFocus} />
			<button type="button">Other</button>
			{isMounted ? (
				<Dialog isOpen={isOpen} onClose={() => {}} label="Dialog">
					<button type="button">Inside</button>
					{children}
				</Dialog>
			) : null}
		</>
	);
}

function getOpener(): HTMLElement {
	return screen.getByRole('button', { name: 'Opener' });
}

function renderOpenFromOpener({ children }: { children?: ReactNode } = {}) {
	const onOpenerFocus = jest.fn();
	const view = render(<Page isOpen={false} onOpenerFocus={onOpenerFocus} />);
	act(() => {
		getOpener().focus();
	});
	view.rerender(
		<Page isOpen onOpenerFocus={onOpenerFocus}>
			{children}
		</Page>,
	);
	const dialog = screen.getByRole<HTMLDialogElement>('dialog', { hidden: true });
	expect(dialog.open).toBe(true);
	expect(screen.getByRole('button', { name: 'Inside', hidden: true })).toHaveFocus();
	expect(onOpenerFocus).toHaveBeenCalledTimes(1);
	return { ...view, dialog, onOpenerFocus };
}

describe('Dialog: focus returns after the commit', () => {
	it('closes natively in the commit, and returns focus in the microtask after it', async () => {
		const { rerender, dialog, onOpenerFocus } = renderOpenFromOpener();

		rerender(<Page isOpen={false} onOpenerFocus={onOpenerFocus} />);

		expect(dialog.open).toBe(false);
		expect(document.body).toHaveFocus();
		await flushFocusReturn();
		expect(getOpener()).toHaveFocus();
	});

	it('returns focus to the opener, and React sees it', async () => {
		const { rerender, onOpenerFocus } = renderOpenFromOpener();

		rerender(<Page isOpen={false} onOpenerFocus={onOpenerFocus} />);
		await flushFocusReturn();

		expect(getOpener()).toHaveFocus();
		expect(onOpenerFocus).toHaveBeenCalledTimes(2);
	});

	it('returns focus to the opener when it unmounts while it is open, and React sees it', async () => {
		const { rerender, onOpenerFocus } = renderOpenFromOpener();

		rerender(<Page isMounted={false} isOpen onOpenerFocus={onOpenerFocus} />);
		await flushFocusReturn();

		expect(getOpener()).toHaveFocus();
		expect(onOpenerFocus).toHaveBeenCalledTimes(2);
	});

	// The native close of a modal returns focus in any case.
	it('returns focus to the opener when focus was lost before it unmounts while it is open', async () => {
		const { rerender, onOpenerFocus } = renderOpenFromOpener();
		act(() => {
			screen.getByRole('button', { name: 'Inside', hidden: true }).blur();
		});
		expect(document.body).toHaveFocus();

		rerender(<Page isMounted={false} isOpen onOpenerFocus={onOpenerFocus} />);
		await flushFocusReturn();

		expect(getOpener()).toHaveFocus();
		expect(onOpenerFocus).toHaveBeenCalledTimes(2);
	});

	it('keeps focus that moved in the commit that unmounts it', async () => {
		const { rerender, onOpenerFocus } = renderOpenFromOpener({ children: <FocusOtherOnUnmount /> });

		rerender(<Page isMounted={false} isOpen onOpenerFocus={onOpenerFocus} />);
		await flushFocusReturn();

		expect(screen.getByRole('button', { name: 'Other' })).toHaveFocus();
		expect(onOpenerFocus).toHaveBeenCalledTimes(1);
	});
});
