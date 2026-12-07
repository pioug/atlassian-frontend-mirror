import { fireEvent, renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { useCloseManager } from './useCloseManager';

describe('useCloseManager', () => {
	it('reports clicks outside the container by default', async () => {
		const callback = jest.fn();
		const ref = { current: document.createElement('div') };
		renderHook(() => useCloseManager(ref, callback));

		await userEvent.click(document.body);

		expect(callback).toHaveBeenCalledTimes(1);
		expect(callback).toHaveBeenCalledWith('CLICK_OUTSIDE');
	});

	it('ignores clicks on the container and its descendants', async () => {
		const callback = jest.fn();
		const ref = { current: document.body };
		const child = document.createElement('button');
		document.body.append(child);
		renderHook(() => useCloseManager(ref, callback));

		await userEvent.click(child);
		await userEvent.click(document.body);

		expect(callback).not.toHaveBeenCalled();
		child.remove();
	});

	it('ignores outside clicks while the container ref is empty', async () => {
		const callback = jest.fn();
		renderHook(() => useCloseManager({ current: null }, callback));

		await userEvent.click(document.body);

		expect(callback).not.toHaveBeenCalled();
	});

	it('ignores click events whose target is not a DOM node', () => {
		const callback = jest.fn();
		const ref = { current: document.createElement('div') };
		renderHook(() => useCloseManager(ref, callback));
		const event = new MouseEvent('click', { bubbles: true });
		Object.defineProperty(event, 'target', { value: window });

		document.dispatchEvent(event);

		expect(callback).not.toHaveBeenCalled();
	});

	it('reports the Escape key', async () => {
		const callback = jest.fn();
		renderHook(() => useCloseManager({ current: null }, callback));

		await userEvent.keyboard('{Escape}');

		expect(callback).toHaveBeenCalledTimes(1);
		expect(callback).toHaveBeenCalledWith('ESCAPE');
	});

	it('reports the legacy Esc key', () => {
		const callback = jest.fn();
		renderHook(() => useCloseManager({ current: null }, callback));

		// eslint-disable-next-line testing-library/prefer-user-event -- exercise the literal legacy key value
		fireEvent.keyDown(document, { key: 'Esc' });

		expect(callback).toHaveBeenCalledWith('ESCAPE');
	});

	it('ignores unrelated keys', async () => {
		const callback = jest.fn();
		renderHook(() => useCloseManager({ current: null }, callback));

		await userEvent.keyboard('{Enter}');

		expect(callback).not.toHaveBeenCalled();
	});

	it('ignores clicks and keys while disabled', async () => {
		const callback = jest.fn();
		const ref = { current: document.createElement('div') };
		renderHook(() => useCloseManager(ref, callback, false, false));

		await userEvent.click(document.body);
		await userEvent.keyboard('{Escape}');

		expect(callback).not.toHaveBeenCalled();
	});

	it('adds and removes handlers when enabled changes', async () => {
		const callback = jest.fn();
		const ref = { current: document.createElement('div') };
		const { rerender } = renderHook(
			({ enabled }) => useCloseManager(ref, callback, false, enabled),
			{ initialProps: { enabled: false } },
		);

		rerender({ enabled: true });
		await userEvent.click(document.body);
		rerender({ enabled: false });
		await userEvent.click(document.body);
		await userEvent.keyboard('{Escape}');

		expect(callback).toHaveBeenCalledTimes(1);
		expect(callback).toHaveBeenCalledWith('CLICK_OUTSIDE');
	});

	it('removes click and keyboard handlers on unmount', async () => {
		const callback = jest.fn();
		const ref = { current: document.createElement('div') };
		const { unmount } = renderHook(() => useCloseManager(ref, callback));

		unmount();
		await userEvent.click(document.body);
		await userEvent.keyboard('{Escape}');

		expect(callback).not.toHaveBeenCalled();
	});

	it('uses the latest callback after rerender', async () => {
		const firstCallback = jest.fn();
		const nextCallback = jest.fn();
		const ref = { current: document.createElement('div') };
		const { rerender } = renderHook(({ callback }) => useCloseManager(ref, callback), {
			initialProps: { callback: firstCallback },
		});

		rerender({ callback: nextCallback });
		await userEvent.click(document.body);
		await userEvent.keyboard('{Escape}');

		expect(firstCallback).not.toHaveBeenCalled();
		expect(nextCallback.mock.calls).toEqual([['CLICK_OUTSIDE'], ['ESCAPE']]);
	});

	it('captures stopped clicks only when capture is enabled', async () => {
		const callback = jest.fn();
		const ref = { current: document.createElement('div') };
		const outside = document.createElement('button');
		outside.addEventListener('click', (event) => event.stopPropagation());
		document.body.append(outside);
		const { rerender, unmount } = renderHook(
			({ capture }) => useCloseManager(ref, callback, capture),
			{ initialProps: { capture: false } },
		);

		await userEvent.click(outside);
		expect(callback).not.toHaveBeenCalled();
		rerender({ capture: true });
		await userEvent.click(outside);
		expect(callback).toHaveBeenCalledWith('CLICK_OUTSIDE');
		unmount();
		await userEvent.click(outside);
		expect(callback).toHaveBeenCalledTimes(1);
		outside.remove();
	});

	it('uses a replacement ref object without retaining the previous container', async () => {
		const callback = jest.fn();
		const previousContainer = document.createElement('div');
		const nextContainer = document.createElement('div');
		document.body.append(previousContainer, nextContainer);
		const { rerender } = renderHook(({ ref }) => useCloseManager(ref, callback), {
			initialProps: { ref: { current: previousContainer } },
		});

		rerender({ ref: { current: nextContainer } });
		await userEvent.click(nextContainer);
		expect(callback).not.toHaveBeenCalled();
		await userEvent.click(previousContainer);
		expect(callback.mock.calls).toEqual([['CLICK_OUTSIDE']]);
		previousContainer.remove();
		nextContainer.remove();
	});
});
