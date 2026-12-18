import type { SearchPageConfig } from '../../types';
import { isContainedWithinMediaWrapper } from '../../vc-observer/media-wrapper/vc-utils';
import { RLLPlaceholderHandlers } from '../../vc-observer/observers/rll-placeholders';
import type { VCObserverEntryType } from '../types';
import ViewportObserver from './index';
import {
	createIntersectionObserver,
	type IntersectionObserverArgs,
	type VCIntersectionObserver,
} from './intersection-observer';
import createMutationObserver, { type CreateMutationObserverProps } from './mutation-observer';
import {
	default as createPerformanceObserver,
	type CreatePerformanceObserverArgs,
} from './performance-observer/index';
import type { AttributeMutationData } from './types';
import { isContainedWithinSmartAnswers } from './utils/is-contained-within-smart-answers';

jest.mock('../../vc-observer/media-wrapper/vc-utils', () => ({
	isContainedWithinMediaWrapper: jest.fn(),
}));

jest.mock('./utils/is-contained-within-smart-answers', () => ({
	isContainedWithinSmartAnswers: jest.fn(),
}));

const isContainedWithinSmartAnswersMock = isContainedWithinSmartAnswers as jest.Mock;

jest.mock('../../vc-observer/observers/rll-placeholders');
jest.mock('./intersection-observer');
jest.mock('./mutation-observer');
jest.mock('./performance-observer/convertPhysicalToLogicalResolution');
jest.mock('./performance-observer/index');
describe('ViewportObserver', () => {
	let mockIntersectionObserver: jest.Mocked<VCIntersectionObserver>;
	let mockMutationObserver: jest.Mocked<MutationObserver>;
	let mockPerformanceObserver: jest.Mocked<PerformanceObserver>;
	let searchPageConfigMock: SearchPageConfig;
	let onChangeMock: jest.Mock;

	let onChildListMutation: CreateMutationObserverProps['onChildListMutation'];
	let onAttributeMutation: CreateMutationObserverProps['onAttributeMutation'];

	let intersectionOnEntry: IntersectionObserverArgs['onEntry'];

	let onLayoutShift: CreatePerformanceObserverArgs['onLayoutShift'];

	let observer: ViewportObserver;
	let mockIsRLLPlaceholderHydration: jest.Mock;

	beforeEach(() => {
		mockIntersectionObserver = {
			watchAndTag: jest.fn(),
			disconnect: jest.fn(),
			unobserve: jest.fn(),
		};
		mockMutationObserver = {
			observe: jest.fn(),
			disconnect: jest.fn(),
			takeRecords: jest.fn(),
		};
		mockPerformanceObserver = {
			observe: jest.fn(),
			disconnect: jest.fn(),
			takeRecords: jest.fn(),
		};
		searchPageConfigMock = {
			enableSmartAnswersMutations: false,
			searchPageRoute: undefined,
		};
		onChangeMock = jest.fn();
		mockIsRLLPlaceholderHydration = jest.fn();
		(RLLPlaceholderHandlers.getInstance as jest.Mock) = jest.fn().mockReturnValue({
			isRLLPlaceholderHydration: mockIsRLLPlaceholderHydration,
		});

		(createIntersectionObserver as jest.Mock).mockImplementation(
			(arg: IntersectionObserverArgs) => {
				intersectionOnEntry = arg.onEntry;
				return mockIntersectionObserver;
			},
		);
		(createMutationObserver as jest.Mock).mockImplementation((arg: CreateMutationObserverProps) => {
			onChildListMutation = arg.onChildListMutation;
			onAttributeMutation = arg.onAttributeMutation;
			return mockMutationObserver;
		});
		(createPerformanceObserver as jest.Mock).mockImplementation(
			(arg: CreatePerformanceObserverArgs) => {
				onLayoutShift = arg.onLayoutShift;
				return mockPerformanceObserver;
			},
		);

		observer = new ViewportObserver({
			onChange: onChangeMock,
			searchPageConfig: searchPageConfigMock,
		});
		observer.start();
	});

	it('should initialize observers in the constructor', () => {
		observer.start();
		expect(createIntersectionObserver).toHaveBeenCalled();
		expect(createMutationObserver).toHaveBeenCalled();
		expect(createPerformanceObserver).toHaveBeenCalled();

		expect(observer).toBeDefined();
	});

	it('should start the observers', () => {
		observer.start();

		expect(mockMutationObserver.observe).toHaveBeenCalledWith(document.body, {
			attributeOldValue: true,
			attributes: true,
			childList: true,
			subtree: true,
		});
		expect(mockPerformanceObserver.observe).toHaveBeenCalledWith({
			type: 'layout-shift',
			buffered: true,
			durationThreshold: 30,
		});
	});

	it('should stop the observers', () => {
		observer.stop();

		expect(mockMutationObserver.disconnect).toHaveBeenCalled();
		expect(mockIntersectionObserver.disconnect).toHaveBeenCalled();
		expect(mockPerformanceObserver.disconnect).toHaveBeenCalled();
	});

	describe('Mutation Observer', () => {
		beforeEach(() => {
			(isContainedWithinMediaWrapper as jest.Mock).mockReset();
		});
		describe('onChildListMutation', () => {
			it('should handle added node', () => {
				const targetElement = document.createElement('div');
				const node1 = document.createElement('div');
				onChildListMutation({
					target: new WeakRef(targetElement),
					addedNodes: [new WeakRef(node1)],
					removedNodes: [],
					timestamp: 100,
				});

				expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
					node1,
					expect.any(Function),
				);

				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];

				if (typeof tagFn !== 'function') {
					// should not come here assertion above already guarantee
					// this block to make Typescript do type assertion
					throw new Error('unexpected error');
				}
				const taggedMutationType = tagFn({ target: node1, rect: new DOMRect(0, 0, 10, 10) });
				expect(taggedMutationType).toEqual('mutation:element');
			});

			it('should handle rll placeholder elements', () => {
				const targetElement = document.createElement('div');
				targetElement.setAttribute('data-vc-ignore-if-no-layout-shift', 'true');
				const rllNode = document.createElement('div');
				targetElement.appendChild(rllNode);
				mockIsRLLPlaceholderHydration.mockReturnValue(true);
				onChildListMutation({
					target: new WeakRef(targetElement),
					addedNodes: [new WeakRef(rllNode)],
					removedNodes: [],
					timestamp: 100,
				});

				expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
					rllNode,
					expect.any(Function),
				);

				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];

				if (typeof tagFn !== 'function') {
					// should not come here assertion above already guarantee
					// this block to make Typescript do type assertion
					throw new Error('unexpected error');
				}
				const rect = new DOMRect(0, 0, 10, 10);
				const taggedMutationType = tagFn({ target: rllNode, rect });
				expect(taggedMutationType).toEqual('mutation:rll-placeholder');
				expect(mockIsRLLPlaceholderHydration).toHaveBeenCalledWith(rect);
			});

			it('should handle element remount', () => {
				const targetElement = document.createElement('div');
				targetElement.setAttribute('data-vc-ignore-if-no-layout-shift', 'true');
				const oldNode = document.createElement('div');
				oldNode.id = 'id1';
				targetElement.appendChild(oldNode);

				const oldRect = new DOMRect(0, 0, 10, 10);
				intersectionOnEntry({
					target: oldNode,
					rect: oldRect,
					time: 100,
					type: 'mutation:element',
					mutationData: null,
				});

				const newNode = document.createElement('div');
				newNode.id = 'id1'; // same id as old
				targetElement.appendChild(newNode);

				onChildListMutation({
					target: new WeakRef(targetElement),
					addedNodes: [new WeakRef(newNode)],
					removedNodes: [new WeakRef(oldNode)],
					timestamp: 100,
				});

				expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
					newNode,
					expect.any(Function),
				);

				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];

				if (typeof tagFn !== 'function') {
					throw new Error('unexpected error');
				}
				const taggedMutationType = tagFn({ target: newNode, rect: new DOMRect(0, 0, 10, 10) });
				expect(taggedMutationType).toEqual('mutation:remount');
			});

			it('should handle element replacement', () => {
				const targetElement = document.createElement('div');
				targetElement.setAttribute('data-vc-ignore-if-no-layout-shift', 'true');
				const oldNode = document.createElement('div');
				oldNode.id = 'old';
				targetElement.appendChild(oldNode);

				const oldRect = new DOMRect(0, 0, 10, 10);
				intersectionOnEntry({
					target: oldNode,
					rect: oldRect,
					time: 100,
					type: 'mutation:element',
					mutationData: null,
				});

				const newNode = document.createElement('div');
				newNode.id = 'new';
				targetElement.appendChild(newNode);
				const newRect = new DOMRect(0, 0, 10, 10);

				onChildListMutation({
					target: new WeakRef(targetElement),
					addedNodes: [new WeakRef(newNode)],
					removedNodes: [new WeakRef(oldNode)],
					timestamp: 100,
				});

				expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
					newNode,
					expect.any(Function),
				);

				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];

				if (typeof tagFn !== 'function') {
					// should not come here assertion above already guarantee
					// this block to make Typescript do type assertion
					throw new Error('unexpected error');
				}
				const taggedMutationType = tagFn({ target: newNode, rect: newRect });
				expect(taggedMutationType).toEqual('mutation:element-replacement');
			});

			it('should handle media wrapper elements', () => {
				const targetElement = document.createElement('div');
				const mediaNode = document.createElement('div');
				(isContainedWithinMediaWrapper as jest.Mock).mockReturnValue(true);
				onChildListMutation({
					target: new WeakRef(targetElement),
					addedNodes: [new WeakRef(mediaNode)],
					removedNodes: [],
					timestamp: 100,
				});

				expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
					mediaNode,
					expect.any(Function),
				);

				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];

				if (typeof tagFn !== 'function') {
					throw new Error('unexpected error');
				}
				const taggedMutationType = tagFn({ target: mediaNode, rect: new DOMRect(0, 0, 10, 10) });
				expect(isContainedWithinMediaWrapper).toHaveBeenCalledWith(mediaNode);
				expect(taggedMutationType).toEqual('mutation:media');
			});
		});

		describe('onAttributeMutation', () => {
			it('should handle attribute mutation', () => {
				const target = document.createElement('div');

				onAttributeMutation({ target, attributeName: 'style', timestamp: 100 });

				expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
					target,
					expect.any(Function),
				);

				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];

				if (typeof tagFn !== 'function') {
					// should not come here assertion above already guarantee
					// this block to make Typescript do type assertion
					throw new Error('unexpected error');
				}
				const taggedMutationType = tagFn({ target, rect: new DOMRect(0, 0, 10, 10) });
				expect(typeof taggedMutationType).toEqual('object');
				if (typeof taggedMutationType !== 'object') {
					// should not come here assertion above already guarantee
					// this block to make Typescript do type assertion
					throw new Error('unexpected error');
				}
				expect(taggedMutationType?.type).toEqual('mutation:attribute');
				expect((taggedMutationType?.mutationData as AttributeMutationData).attributeName).toEqual(
					'style',
				);
			});

			it('should handle rll placeholder attribute mutations', () => {
				const target = document.createElement('div');
				mockIsRLLPlaceholderHydration.mockReturnValue(true);
				onAttributeMutation({ target, attributeName: 'style', timestamp: 100 });

				expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
					target,
					expect.any(Function),
				);

				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];

				if (typeof tagFn !== 'function') {
					throw new Error('unexpected error');
				}
				const rect = new DOMRect(0, 0, 10, 10);
				const taggedMutationType = tagFn({ target, rect });
				expect(typeof taggedMutationType).toEqual('object');
				if (typeof taggedMutationType !== 'object') {
					throw new Error('unexpected error');
				}
				expect(taggedMutationType?.type).toEqual('mutation:rll-placeholder');
				expect((taggedMutationType?.mutationData as AttributeMutationData).attributeName).toEqual(
					'style',
				);
				expect(mockIsRLLPlaceholderHydration).toHaveBeenCalledWith(rect);
			});

			it('should handle attribute mutation with oldValue and newValue', () => {
				const target = document.createElement('div');

				onAttributeMutation({
					target,
					attributeName: 'style',
					oldValue: 'color: red',
					newValue: 'color: blue',
					timestamp: 100,
				});

				expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
					target,
					expect.any(Function),
				);

				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];

				if (typeof tagFn !== 'function') {
					throw new Error('unexpected error');
				}
				const taggedMutationType = tagFn({ target, rect: new DOMRect(0, 0, 10, 10) });
				expect(typeof taggedMutationType).toEqual('object');
				if (typeof taggedMutationType !== 'object') {
					throw new Error('unexpected error');
				}
				expect(taggedMutationType?.type).toEqual('mutation:attribute' as VCObserverEntryType);
				expect((taggedMutationType?.mutationData as AttributeMutationData).attributeName).toEqual(
					'style',
				);
				expect((taggedMutationType?.mutationData as AttributeMutationData).oldValue).toEqual(
					'color: red',
				);
				expect((taggedMutationType?.mutationData as AttributeMutationData).newValue).toEqual(
					'color: blue',
				);
			});

			it('should handle attribute mutation with no layout shift and oldValue/newValue', () => {
				const target = document.createElement('div');

				const rect = new DOMRect(0, 0, 10, 10);
				intersectionOnEntry({
					target,
					rect,
					time: 100,
					type: 'mutation:element' as VCObserverEntryType,
					mutationData: null,
				});

				onAttributeMutation({
					target,
					attributeName: 'style',
					oldValue: 'color: red',
					newValue: 'color: blue',
					timestamp: 100,
				});

				expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
					target,
					expect.any(Function),
				);

				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];

				if (typeof tagFn !== 'function') {
					throw new Error('unexpected error');
				}
				const taggedMutationType = tagFn({ target, rect });
				expect(typeof taggedMutationType).toEqual('object');
				if (typeof taggedMutationType !== 'object') {
					throw new Error('unexpected error');
				}
				expect(taggedMutationType?.type).toEqual(
					'mutation:attribute:no-layout-shift' as VCObserverEntryType,
				);
				expect((taggedMutationType?.mutationData as AttributeMutationData).attributeName).toEqual(
					'style',
				);
				expect((taggedMutationType?.mutationData as AttributeMutationData).oldValue).toEqual(
					'color: red',
				);
				expect((taggedMutationType?.mutationData as AttributeMutationData).newValue).toEqual(
					'color: blue',
				);
			});

			it('should handle attribute with no layout shift', () => {
				const target = document.createElement('div');

				const rect = new DOMRect(0, 0, 10, 10);
				intersectionOnEntry({
					target,
					rect,
					time: 100,
					type: 'mutation:element',
					mutationData: null,
				});

				onAttributeMutation({ target, attributeName: 'style', timestamp: 100 });

				expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
					target,
					expect.any(Function),
				);

				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];

				if (typeof tagFn !== 'function') {
					// should not come here assertion above already guarantee
					// this block to make Typescript do type assertion
					throw new Error('unexpected error');
				}
				const taggedMutationType = tagFn({ target, rect });
				expect(typeof taggedMutationType).toEqual('object');
				if (typeof taggedMutationType !== 'object') {
					// should not come here assertion above already guarantee
					// this block to make Typescript do type assertion
					throw new Error('unexpected error');
				}
				expect(taggedMutationType?.type).toEqual('mutation:attribute:no-layout-shift');
				expect((taggedMutationType?.mutationData as AttributeMutationData).attributeName).toEqual(
					'style',
				);
			});
		});

		it('should handle media wrapper attribute mutations', () => {
			const target = document.createElement('div');
			(isContainedWithinMediaWrapper as jest.Mock).mockReturnValue(true);
			onAttributeMutation({ target, attributeName: 'class', timestamp: 100 });

			expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
				target,
				expect.any(Function),
			);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];
			if (typeof tagFn !== 'function') {
				throw new Error('unexpected error');
			}
			const taggedMutationType = tagFn({ target, rect: new DOMRect(0, 0, 10, 10) });

			expect(isContainedWithinMediaWrapper).toHaveBeenCalledWith(target);
			expect(typeof taggedMutationType).toEqual('object');
			if (typeof taggedMutationType !== 'object') {
				throw new Error('unexpected error');
			}
			expect(taggedMutationType?.type).toEqual('mutation:media');
			expect((taggedMutationType?.mutationData as AttributeMutationData).attributeName).toEqual(
				'class',
			);
		});

		it('should handle media wrapper attribute mutations with previous rect', () => {
			const target = document.createElement('div');
			(isContainedWithinMediaWrapper as jest.Mock).mockReturnValue(true);
			// First, set an initial rect
			const initialRect = new DOMRect(0, 0, 10, 10);
			intersectionOnEntry({
				target,
				rect: initialRect,
				time: 100,
				type: 'mutation:media',
				mutationData: null,
			});
			onAttributeMutation({ target, attributeName: 'class', timestamp: 100 });

			expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
				target,
				expect.any(Function),
			);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];
			if (typeof tagFn !== 'function') {
				throw new Error('unexpected error');
			}
			// Test with a new rect
			const newRect = new DOMRect(0, 0, 20, 20);
			const taggedMutationType = tagFn({ target, rect: newRect });

			expect(isContainedWithinMediaWrapper).toHaveBeenCalledWith(target);
			expect(typeof taggedMutationType).toEqual('object');
			if (typeof taggedMutationType !== 'object') {
				throw new Error('unexpected error');
			}
			expect(taggedMutationType?.type).toEqual('mutation:media');
			expect((taggedMutationType?.mutationData as AttributeMutationData).attributeName).toEqual(
				'class',
			);
		});

		describe('smart answers mutations', () => {
			beforeEach(() => {
				isContainedWithinSmartAnswersMock.mockClear();
				searchPageConfigMock.enableSmartAnswersMutations = true;
				searchPageConfigMock.searchPageRoute = '/search';
			});

			afterEach(() => {
				searchPageConfigMock.enableSmartAnswersMutations = false;
				searchPageConfigMock.searchPageRoute = undefined;
			});

			describe('on the search page route', () => {
				beforeEach(() => {
					global.window = Object.create(window);
					Object.defineProperty(window, 'location', {
						value: {
							...window.location,
							pathname: '/search',
						},
						writable: true,
					});
				});

				afterEach(() => {
					Object.defineProperty(window, 'location', {
						value: {
							...window.location,
							pathname: '/',
						},
						writable: true,
					});
				});

				describe('onChildListMutation', () => {
					it('should identify smart answers elements as mutation:smart-answers-element', () => {
						const targetElement = document.createElement('div');
						const smartAnswersNode = document.createElement('div');
						isContainedWithinSmartAnswersMock.mockReturnValue(true);
						onChildListMutation({
							target: new WeakRef(targetElement),
							addedNodes: [new WeakRef(smartAnswersNode)],
							removedNodes: [],
							timestamp: 100,
						});
						expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
							smartAnswersNode,
							expect.any(Function),
						);
						// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
						const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];
						if (typeof tagFn !== 'function') {
							throw new Error('unexpected error');
						}
						const taggedMutationType = tagFn({
							target: smartAnswersNode,
							rect: new DOMRect(0, 0, 10, 10),
						});
						expect(isContainedWithinSmartAnswers).toHaveBeenCalledWith(smartAnswersNode);
						expect(taggedMutationType).toEqual('mutation:smart-answers-element');
					});

					it('should not check elements are smart answers elements if it is disabled', () => {
						searchPageConfigMock.enableSmartAnswersMutations = false;
						searchPageConfigMock.searchPageRoute = '/search';

						const targetElement = document.createElement('div');
						const smartAnswersNode = document.createElement('div');
						isContainedWithinSmartAnswersMock.mockReturnValue(true);
						onChildListMutation({
							target: new WeakRef(targetElement),
							addedNodes: [new WeakRef(smartAnswersNode)],
							removedNodes: [],
							timestamp: 100,
						});
						expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
							smartAnswersNode,
							expect.any(Function),
						);
						// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
						const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];
						if (typeof tagFn !== 'function') {
							throw new Error('unexpected error');
						}
						const taggedMutationType = tagFn({
							target: smartAnswersNode,
							rect: new DOMRect(0, 0, 10, 10),
						});
						expect(isContainedWithinSmartAnswers).not.toHaveBeenCalled();
						expect(taggedMutationType).toEqual('mutation:element');
					});

					it('should not check elements are smart answers elements if there is no search page route', () => {
						searchPageConfigMock.enableSmartAnswersMutations = true;
						searchPageConfigMock.searchPageRoute = undefined;

						const targetElement = document.createElement('div');
						const smartAnswersNode = document.createElement('div');
						isContainedWithinSmartAnswersMock.mockReturnValue(true);
						onChildListMutation({
							target: new WeakRef(targetElement),
							addedNodes: [new WeakRef(smartAnswersNode)],
							removedNodes: [],
							timestamp: 100,
						});
						expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
							smartAnswersNode,
							expect.any(Function),
						);
						// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
						const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];
						if (typeof tagFn !== 'function') {
							throw new Error('unexpected error');
						}
						const taggedMutationType = tagFn({
							target: smartAnswersNode,
							rect: new DOMRect(0, 0, 10, 10),
						});
						expect(isContainedWithinSmartAnswers).not.toHaveBeenCalled();
						expect(taggedMutationType).toEqual('mutation:element');
					});

					it('should not identify smart answers elements as mutation:smart-answers-element if not contained within smart answers', () => {
						const targetElement = document.createElement('div');
						const smartAnswersNode = document.createElement('div');
						isContainedWithinSmartAnswersMock.mockReturnValue(false);
						onChildListMutation({
							target: new WeakRef(targetElement),
							addedNodes: [new WeakRef(smartAnswersNode)],
							removedNodes: [],
							timestamp: 100,
						});
						expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
							smartAnswersNode,
							expect.any(Function),
						);
						// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
						const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];
						if (typeof tagFn !== 'function') {
							throw new Error('unexpected error');
						}
						const taggedMutationType = tagFn({
							target: smartAnswersNode,
							rect: new DOMRect(0, 0, 10, 10),
						});
						expect(isContainedWithinSmartAnswers).toHaveBeenCalledWith(smartAnswersNode);
						expect(taggedMutationType).toEqual('mutation:element');
					});
				});

				describe('onAttributeMutation', () => {
					it('should identify smart answers elements as mutation:smart-answers-attribute', () => {
						isContainedWithinSmartAnswersMock.mockReturnValue(true);

						const target = document.createElement('div');

						onAttributeMutation({ target, attributeName: 'style', timestamp: 100 });

						expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
							target,
							expect.any(Function),
						);

						// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
						const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];

						if (typeof tagFn !== 'function') {
							// should not come here assertion above already guarantee
							// this block to make Typescript do type assertion
							throw new Error('unexpected error');
						}
						const taggedMutationType = tagFn({ target, rect: new DOMRect(0, 0, 10, 10) });
						expect(typeof taggedMutationType).toEqual('object');
						if (typeof taggedMutationType !== 'object') {
							// should not come here assertion above already guarantee
							// this block to make Typescript do type assertion
							throw new Error('unexpected error');
						}
						expect(isContainedWithinSmartAnswers).toHaveBeenCalled();
						expect(taggedMutationType?.type).toEqual('mutation:smart-answers-attribute');
						expect(
							(taggedMutationType?.mutationData as AttributeMutationData).attributeName,
						).toEqual('style');
					});

					it('should not identify smart answers elements as mutation:smart-answers-attribute if not contained within smart answers', () => {
						isContainedWithinSmartAnswersMock.mockReturnValue(false);

						const target = document.createElement('div');

						onAttributeMutation({ target, attributeName: 'style', timestamp: 100 });

						expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
							target,
							expect.any(Function),
						);

						// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
						const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];

						if (typeof tagFn !== 'function') {
							// should not come here assertion above already guarantee
							// this block to make Typescript do type assertion
							throw new Error('unexpected error');
						}
						const taggedMutationType = tagFn({ target, rect: new DOMRect(0, 0, 10, 10) });
						expect(typeof taggedMutationType).toEqual('object');
						if (typeof taggedMutationType !== 'object') {
							// should not come here assertion above already guarantee
							// this block to make Typescript do type assertion
							throw new Error('unexpected error');
						}
						expect(isContainedWithinSmartAnswers).toHaveBeenCalled();
						expect(taggedMutationType?.type).toEqual('mutation:attribute');
						expect(
							(taggedMutationType?.mutationData as AttributeMutationData).attributeName,
						).toEqual('style');
					});
				});
			});

			describe('not on the search page route', () => {
				describe('onChildListMutation', () => {
					it('should not check elements are smart answers elements', () => {
						const targetElement = document.createElement('div');
						const smartAnswersNode = document.createElement('div');
						isContainedWithinSmartAnswersMock.mockReturnValue(true);
						onChildListMutation({
							target: new WeakRef(targetElement),
							addedNodes: [new WeakRef(smartAnswersNode)],
							removedNodes: [],
							timestamp: 100,
						});
						expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
							smartAnswersNode,
							expect.any(Function),
						);
						// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
						const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];
						if (typeof tagFn !== 'function') {
							throw new Error('unexpected error');
						}
						const taggedMutationType = tagFn({
							target: smartAnswersNode,
							rect: new DOMRect(0, 0, 10, 10),
						});
						expect(isContainedWithinSmartAnswers).not.toHaveBeenCalled();
						expect(taggedMutationType).toEqual('mutation:element');
					});
				});

				describe('onAttributeMutation', () => {
					it('should not check elements are smart answers elements', () => {
						isContainedWithinSmartAnswersMock.mockReturnValue(true);

						const target = document.createElement('div');

						onAttributeMutation({ target, attributeName: 'style', timestamp: 100 });

						expect(mockIntersectionObserver.watchAndTag).toHaveBeenCalledWith(
							target,
							expect.any(Function),
						);

						// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
						const tagFn = mockIntersectionObserver.watchAndTag.mock.calls[0][1];

						if (typeof tagFn !== 'function') {
							// should not come here assertion above already guarantee
							// this block to make Typescript do type assertion
							throw new Error('unexpected error');
						}
						const taggedMutationType = tagFn({ target, rect: new DOMRect(0, 0, 10, 10) });
						expect(typeof taggedMutationType).toEqual('object');
						if (typeof taggedMutationType !== 'object') {
							// should not come here assertion above already guarantee
							// this block to make Typescript do type assertion
							throw new Error('unexpected error');
						}
						expect(isContainedWithinSmartAnswers).not.toHaveBeenCalled();
						expect(taggedMutationType?.type).toEqual('mutation:attribute');
						expect(
							(taggedMutationType?.mutationData as AttributeMutationData).attributeName,
						).toEqual('style');
					});
				});
			});
		});
	});

	describe('Intersection Observer', () => {
		it('should invoke onChange', () => {
			const target = document.createElement('div');
			const rect = new DOMRect(0, 0, 100, 100);
			intersectionOnEntry({
				time: 100,
				type: 'mutation:attribute',
				target,
				rect,
				mutationData: {
					attributeName: 'style',
				},
			});

			expect(onChangeMock).toHaveBeenCalledWith({
				time: 100,
				type: 'mutation:attribute',
				elementRef: new WeakRef(target),
				visible: true,
				rect,
				previousRect: undefined,
				mutationData: {
					attributeName: 'style',
				},
			});
		});

		it('should invoke onChange with correct previousRect', () => {
			const target = document.createElement('div');
			const rectOld = new DOMRect(0, 0, 100, 100);
			intersectionOnEntry({
				time: 100,
				type: 'mutation:attribute',
				target,
				rect: rectOld,
				mutationData: {
					attributeName: 'style',
				},
			});

			const rectNew = new DOMRect(0, 0, 200, 200);
			intersectionOnEntry({
				time: 100,
				type: 'mutation:attribute',
				target,
				rect: rectNew,
				mutationData: {
					attributeName: 'style',
				},
			});

			expect(onChangeMock).toHaveBeenNthCalledWith(2, {
				time: 100,
				type: 'mutation:attribute',
				elementRef: new WeakRef(target),
				visible: true,
				rect: rectNew,
				previousRect: rectOld,
				mutationData: {
					attributeName: 'style',
				},
			});
		});
	});

	describe('Performance Observer', () => {
		it('should invoke onChange', () => {
			const node = document.createElement('div');
			const rectOld = new DOMRect(0, 0, 100, 100);
			const rectNew = new DOMRect(0, 0, 200, 200);
			onLayoutShift({
				time: 100,
				changedRects: [
					{
						node,
						rect: rectNew,
						previousRect: rectOld,
					},
				],
			});
			expect(onChangeMock).toHaveBeenCalledWith({
				time: 100,
				type: 'layout-shift',
				elementRef: new WeakRef(node),
				visible: true,
				rect: rectNew,
				previousRect: rectOld,
			});
		});
	});
});
