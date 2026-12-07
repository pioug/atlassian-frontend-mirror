import { fireEvent, renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { useCloseManagerV2 } from './useCloseManager';

describe('useCloseManagerV2', () => {
	it('reports clicks outside both popup and trigger', async () => {
		const callback = jest.fn();
		const popup = document.createElement('div');
		const trigger = document.createElement('button');
		renderHook(() => useCloseManagerV2(popup, trigger, callback));

		await userEvent.click(document.body);

		expect(callback).toHaveBeenCalledTimes(1);
		expect(callback).toHaveBeenCalledWith('CLICK_OUTSIDE');
	});

	it('ignores clicks on the popup and its descendants', async () => {
		const callback = jest.fn();
		const popup = document.createElement('div');
		const child = document.createElement('button');
		popup.append(child);
		document.body.append(popup);
		renderHook(() => useCloseManagerV2(popup, null, callback));

		await userEvent.click(child);
		await userEvent.click(popup);

		expect(callback).not.toHaveBeenCalled();
		popup.remove();
	});

	it('ignores clicks on the trigger and its descendants', async () => {
		const callback = jest.fn();
		const trigger = document.createElement('button');
		const child = document.createElement('span');
		trigger.append(child);
		document.body.append(trigger);
		renderHook(() => useCloseManagerV2(null, trigger, callback));

		await userEvent.click(child);
		await userEvent.click(trigger);

		expect(callback).not.toHaveBeenCalled();
		trigger.remove();
	});

	it('reports outside clicks when both elements are absent', async () => {
		const callback = jest.fn();
		renderHook(() => useCloseManagerV2(null, null, callback));

		await userEvent.click(document.body);

		expect(callback).toHaveBeenCalledWith('CLICK_OUTSIDE');
	});

	it('reports the Escape key', async () => {
		const callback = jest.fn();
		renderHook(() => useCloseManagerV2(null, null, callback));

		await userEvent.keyboard('{Escape}');

		expect(callback).toHaveBeenCalledTimes(1);
		expect(callback).toHaveBeenCalledWith('ESCAPE');
	});

	it('reports the legacy Esc key', () => {
		const callback = jest.fn();
		renderHook(() => useCloseManagerV2(null, null, callback));

		// eslint-disable-next-line testing-library/prefer-user-event -- exercise the literal legacy key value
		fireEvent.keyDown(document, { key: 'Esc' });

		expect(callback).toHaveBeenCalledWith('ESCAPE');
	});

	it('ignores unrelated keys', async () => {
		const callback = jest.fn();
		renderHook(() => useCloseManagerV2(null, null, callback));

		await userEvent.tab();

		expect(callback).not.toHaveBeenCalled();
	});

	it('ignores clicks and keys while disabled', async () => {
		const callback = jest.fn();
		renderHook(() => useCloseManagerV2(null, null, callback, false, false));

		await userEvent.click(document.body);
		await userEvent.keyboard('{Escape}');

		expect(callback).not.toHaveBeenCalled();
	});

	it('adds and removes handlers when enabled changes', async () => {
		const callback = jest.fn();
		const { rerender } = renderHook(
			({ enabled }) => useCloseManagerV2(null, null, callback, false, enabled),
			{ initialProps: { enabled: false } },
		);

		rerender({ enabled: true });
		await userEvent.keyboard('{Escape}');
		rerender({ enabled: false });
		await userEvent.click(document.body);
		await userEvent.keyboard('{Escape}');

		expect(callback.mock.calls).toEqual([['ESCAPE']]);
	});

	it('removes click and keyboard handlers on unmount', async () => {
		const callback = jest.fn();
		const { unmount } = renderHook(() => useCloseManagerV2(null, null, callback));

		unmount();
		await userEvent.click(document.body);
		await userEvent.keyboard('{Escape}');

		expect(callback).not.toHaveBeenCalled();
	});

	it('uses the latest callback after rerender', async () => {
		const firstCallback = jest.fn();
		const nextCallback = jest.fn();
		const popup = document.createElement('div');
		const { rerender } = renderHook(({ callback }) => useCloseManagerV2(popup, null, callback), {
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
		const outside = document.createElement('button');
		outside.addEventListener('click', (event) => event.stopPropagation());
		document.body.append(outside);
		const { rerender, unmount } = renderHook(
			({ capture }) => useCloseManagerV2(null, null, callback, capture),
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

	it('uses a replacement trigger without retaining the previous trigger', async () => {
		const callback = jest.fn();
		const previousTrigger = document.createElement('button');
		const nextTrigger = document.createElement('button');
		document.body.append(previousTrigger, nextTrigger);
		const { rerender } = renderHook(({ trigger }) => useCloseManagerV2(null, trigger, callback), {
			initialProps: { trigger: previousTrigger },
		});

		rerender({ trigger: nextTrigger });
		await userEvent.click(nextTrigger);
		expect(callback).not.toHaveBeenCalled();
		await userEvent.click(previousTrigger);
		expect(callback.mock.calls).toEqual([['CLICK_OUTSIDE']]);
		previousTrigger.remove();
		nextTrigger.remove();
	});

	it('uses a replacement popup without retaining the previous popup', async () => {
		const callback = jest.fn();
		const previousPopup = document.createElement('div');
		const nextPopup = document.createElement('div');
		document.body.append(previousPopup, nextPopup);
		const { rerender } = renderHook(({ popup }) => useCloseManagerV2(popup, null, callback), {
			initialProps: { popup: previousPopup },
		});

		rerender({ popup: nextPopup });
		await userEvent.click(nextPopup);
		expect(callback).not.toHaveBeenCalled();
		await userEvent.click(previousPopup);
		expect(callback.mock.calls).toEqual([['CLICK_OUTSIDE']]);
		previousPopup.remove();
		nextPopup.remove();
	});
});
