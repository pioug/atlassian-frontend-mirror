import React from 'react';

import { render } from '@testing-library/react';

import { ScrollingTabList } from '../../index';

describe('ScrollingTabList', () => {
	it('should disconnect MutationObserver on unmount', async () => {
		const observe = jest.fn();
		const disconnect = jest.fn();
		const originalMutationObserver = global.MutationObserver;

		global.MutationObserver = jest.fn(() => ({
			observe,
			disconnect,
			takeRecords: jest.fn(),
		})) as unknown as typeof MutationObserver;

		try {
			const { container, unmount } = render(
				<ScrollingTabList>
					<div role="tablist">
						<div role="tab" aria-selected="true">
							Tab 1
						</div>
						<div role="tab" aria-selected="false">
							Tab 2
						</div>
					</div>
				</ScrollingTabList>,
			);

			await expect(container).toBeAccessible();
			expect(observe).toHaveBeenCalledTimes(1);
			expect(disconnect).not.toHaveBeenCalled();

			unmount();

			expect(disconnect).toHaveBeenCalledTimes(1);
		} finally {
			global.MutationObserver = originalMutationObserver;
		}
	});

	it('should disconnect MutationObserver without throwing when no tablist is present', () => {
		const observe = jest.fn();
		const disconnect = jest.fn();
		const originalMutationObserver = global.MutationObserver;

		global.MutationObserver = jest.fn(() => ({
			observe,
			disconnect,
			takeRecords: jest.fn(),
		})) as unknown as typeof MutationObserver;

		try {
			const { unmount } = render(
				<ScrollingTabList>
					<div>No tablist</div>
				</ScrollingTabList>,
			);

			expect(observe).toHaveBeenCalledTimes(1);
			expect(() => unmount()).not.toThrow();
			expect(disconnect).toHaveBeenCalledTimes(1);
		} finally {
			global.MutationObserver = originalMutationObserver;
		}
	});

	it('should remove click listeners from dynamically added tabs on unmount', () => {
		const originalMutationObserver = global.MutationObserver;
		let observerCallback: MutationCallback | undefined;
		const disconnect = jest.fn();

		global.MutationObserver = jest.fn((cb: MutationCallback) => {
			observerCallback = cb;
			return {
				observe: jest.fn(),
				disconnect,
				takeRecords: jest.fn(),
			};
		}) as unknown as typeof MutationObserver;

		try {
			const { container, unmount } = render(
				<ScrollingTabList>
					<div role="tablist">
						<div role="tab" aria-selected="true">
							Tab 1
						</div>
					</div>
				</ScrollingTabList>,
			);

			const tablist = container.querySelector('[role="tablist"]')!;
			const dynamicTab = document.createElement('div');
			dynamicTab.setAttribute('role', 'tab');
			dynamicTab.textContent = 'Tab 2';
			const addSpy = jest.spyOn(dynamicTab, 'addEventListener');
			const removeSpy = jest.spyOn(dynamicTab, 'removeEventListener');
			tablist.appendChild(dynamicTab);

			observerCallback!(
				[
					{
						type: 'childList',
						addedNodes: [dynamicTab] as unknown as NodeList,
					} as MutationRecord,
				],
				{} as MutationObserver,
			);

			expect(addSpy).toHaveBeenCalledWith('click', expect.any(Function));
			const clickHandler = addSpy.mock.calls.find(([type]) => type === 'click')?.[1];

			unmount();

			expect(removeSpy).toHaveBeenCalledWith('click', clickHandler);
			expect(disconnect).toHaveBeenCalledTimes(1);
		} finally {
			global.MutationObserver = originalMutationObserver;
		}
	});
});
