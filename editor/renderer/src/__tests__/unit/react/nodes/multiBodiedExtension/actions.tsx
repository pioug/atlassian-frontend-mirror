import React from 'react';

import { renderHook } from '@testing-library/react';

import { useMultiBodiedExtensionActions } from '../../../../../react/nodes/multiBodiedExtension/actions';
import { useRendererContext } from '../../../../../renderer-context';

jest.mock('../../../../../renderer-context', () => ({
	...jest.requireActual('../../../../../renderer-context'),
	useRendererContext: jest.fn(),
}));

describe('useMultiBodiedExtensionActions', () => {
	const updateActiveChild = jest.fn();
	const fireAnalyticsEvent = jest.fn();
	const children = [<div key="child1" />, <div key="child2" />];
	const allowBodiedOverride = true;
	const childrenContainer = <div>Container</div>;

	beforeEach(() => {
		jest.clearAllMocks();
		(useRendererContext as jest.Mock).mockReturnValue({
			allowMultiBodiedExtensionHandlers: false,
		});
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe('provides actions', () => {
		it('reports the renderer-owned active frame after it changes', () => {
			const { result, rerender } = renderHook(
				({ activeChildIndex }) =>
					useMultiBodiedExtensionActions({
						activeChildIndex,
						updateActiveChild,
						children,
						allowBodiedOverride,
						childrenContainer,
					}),
				{ initialProps: { activeChildIndex: 0 } },
			);

			expect(result.current.activeChildIndex).toBe(0);
			rerender({ activeChildIndex: 1 });
			expect(result.current.activeChildIndex).toBe(1);
		});

		describe('changeActive', () => {
			it('should change active child when index is valid', () => {
				const { result } = renderHook(() =>
					useMultiBodiedExtensionActions({
						updateActiveChild,
						children,
						allowBodiedOverride,
						childrenContainer,
					}),
				);

				const success = result.current.changeActive(1);
				expect(success).toBe(true);
				expect(updateActiveChild).toHaveBeenCalledWith(1);
			});

			it('should fire analytics when active child changes', () => {
				(useRendererContext as jest.Mock).mockReturnValue({
					allowMultiBodiedExtensionHandlers: true,
				});
				const { result } = renderHook(() =>
					useMultiBodiedExtensionActions({
						updateActiveChild,
						children,
						allowBodiedOverride,
						childrenContainer,
						extensionKey: 'tabs',
						extensionType: 'com.atlassian.confluence.macro.core',
						fireAnalyticsEvent,
					}),
				);

				const success = result.current.changeActive(1);
				expect(success).toBe(true);
				expect(fireAnalyticsEvent).toHaveBeenCalledWith({
					action: 'changeActive',
					actionSubject: 'multiBodiedExtension',
					attributes: {
						extensionType: 'com.atlassian.confluence.macro.core',
						extensionKey: 'tabs',
					},
					eventType: 'track',
				});
			});

			it('should not change active child when index is invalid', () => {
				const { result } = renderHook(() =>
					useMultiBodiedExtensionActions({
						updateActiveChild,
						children,
						allowBodiedOverride,
						childrenContainer,
					}),
				);

				const success = result.current.changeActive('1' as any);
				expect(success).toBe(false);
				expect(updateActiveChild).not.toHaveBeenCalled();
			});
		});

		describe('addChild', () => {
			it('should always return false', () => {
				const { result } = renderHook(() =>
					useMultiBodiedExtensionActions({
						updateActiveChild,
						children,
						allowBodiedOverride,
						childrenContainer,
					}),
				);

				expect(result.current.addChild()).toBe(false);
			});
		});

		describe('getChildrenCount', () => {
			it('should return correct children count', () => {
				const { result } = renderHook(() =>
					useMultiBodiedExtensionActions({
						updateActiveChild,
						children,
						allowBodiedOverride,
						childrenContainer,
					}),
				);

				expect(result.current.getChildrenCount()).toBe(2);
			});

			it('should return 0 if children is not an array', () => {
				const { result } = renderHook(() =>
					useMultiBodiedExtensionActions({
						updateActiveChild,
						children: '123',
						allowBodiedOverride,
						childrenContainer,
					}),
				);

				expect(result.current.getChildrenCount()).toEqual(0);
			});
		});

		describe('removeChild', () => {
			it('should always return false', () => {
				const { result } = renderHook(() =>
					useMultiBodiedExtensionActions({
						updateActiveChild,
						children,
						allowBodiedOverride,
						childrenContainer,
					}),
				);

				expect(result.current.removeChild(0)).toBe(false);
			});
		});

		describe('updateParameters', () => {
			it('should always return false', () => {
				const { result } = renderHook(() =>
					useMultiBodiedExtensionActions({
						updateActiveChild,
						children,
						allowBodiedOverride,
						childrenContainer,
					}),
				);

				expect(result.current.updateParameters({})).toBe(false);
			});
		});

		describe('getChildren', () => {
			it('should always return empty array', () => {
				const { result } = renderHook(() =>
					useMultiBodiedExtensionActions({
						updateActiveChild,
						children,
						allowBodiedOverride,
						childrenContainer,
					}),
				);

				expect(result.current.getChildren()).toEqual([]);
			});
		});

		describe('getChildrenContainer', () => {
			it('should return children container when allowBodiedOverride is true', () => {
				const { result } = renderHook(() =>
					useMultiBodiedExtensionActions({
						updateActiveChild,
						children,
						allowBodiedOverride,
						childrenContainer,
					}),
				);

				expect(result.current.getChildrenContainer()).toBe(childrenContainer);
			});

			it('should return null for children container when allowBodiedOverride is false', () => {
				const { result } = renderHook(() =>
					useMultiBodiedExtensionActions({
						updateActiveChild,
						children,
						allowBodiedOverride: false,
						childrenContainer,
					}),
				);

				expect(result.current.getChildrenContainer()).toBeNull();
			});
		});
	});
});
