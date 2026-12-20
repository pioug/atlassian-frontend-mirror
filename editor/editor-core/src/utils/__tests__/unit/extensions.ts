import React from 'react';

import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';
import { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import combineExtensionProviders from '@atlaskit/editor-common/extensions/combine-extension-providers';
import DefaultExtensionProvider from '@atlaskit/editor-common/extensions/default-extension-provider';
import type {
	ExtensionManifest,
	ExtensionModule,
} from '@atlaskit/editor-common/extensions/extension-manifest';
import type { ExtensionProvider } from '@atlaskit/editor-common/extensions/extension-provider';
import type { QuickInsertProvider } from '@atlaskit/editor-common/provider-factory/quick-insert-provider';
import type { PublicPluginAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { findInsertLocation } from '@atlaskit/editor-common/utils/analytics';
import type { ExtensionPlugin } from '@atlaskit/editor-plugin-extension/extensionPluginType';
import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { createFakeExtensionManifest } from '@atlaskit/editor-test-helpers/extensions';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';

import type EditorActions from '../../../actions';
import { combineQuickInsertProviders } from '../../combineQuickInsertProviders';
import { extensionProviderToQuickInsertProvider } from '../../extensions';

function replaceCustomQuickInsertModules(
	manifest: ExtensionManifest,
	quickInsertModule: ExtensionModule,
): ExtensionManifest {
	manifest.modules.quickInsert = [quickInsertModule];
	return manifest;
}

function setup(customManifests: ExtensionManifest[] = []) {
	const dummyExtension1 = createFakeExtensionManifest({
		title: 'First dummy extension',
		type: 'com.atlassian.forge',
		extensionKey: 'first',
	});

	const dummyExtension2 = createFakeExtensionManifest({
		title: 'Second dummy extension',
		type: 'com.atlassian.forge',
		extensionKey: 'second',
	});

	return new DefaultExtensionProvider([dummyExtension1, dummyExtension2, ...customManifests]);
}

jest.mock('@atlaskit/editor-common/utils/analytics');

describe('#extensionProviderToQuickInsertProvider', () => {
	let dummyExtensionProvider: ExtensionProvider;
	beforeEach(() => {
		dummyExtensionProvider = setup();
	});

	it.each([false, true])('renders an ES-module extension icon, enabled=%s', async (enabled) => {
		(enabled ? mockExpEnabled : mockExpDisabled)('platform_editor_loosely_lazy_migration');
		const Icon = () => React.createElement('span', null, 'Extension icon');
		const provider = new DefaultExtensionProvider([
			replaceCustomQuickInsertModules(
				createFakeExtensionManifest({
					title: 'Icon extension',
					type: 'com.atlassian.test',
					extensionKey: 'icon-extension',
				}),
				{
					key: 'icon-item',
					action: jest.fn(),
					icon: () => Promise.resolve({ __esModule: true, default: Icon }),
				},
			),
		]);
		const quickInsertProvider = await extensionProviderToQuickInsertProvider(
			provider,
			{} as EditorActions,
			{ current: undefined },
		);
		const items = await quickInsertProvider.getItems();

		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		render(React.createElement(React.Fragment, null, items[0].icon?.()));

		expect(await screen.findByText('Extension icon')).toBeVisible();
	});

	describe('slash command representations', () => {
		const createExtensionProviderWithKeywords = () =>
			new DefaultExtensionProvider([
				replaceCustomQuickInsertModules(
					createFakeExtensionManifest({
						title: 'User item',
						type: 'com.atlassian.test',
						extensionKey: 'keyword-extension',
					}),
					{
						key: 'user-item',
						title: 'User item',
						keywords: ['template', 'block'],
						action: jest.fn(),
					},
				),
			]);

		it.each([false, true])('serves ordinary items before skills, combined=%s', async (combined) => {
			mockExpEnabled('platform_editor_slash_command');
			const ordinary = await createExtensionProviderWithKeywords().getExtensions();
			const app = { key: 'skill', source: 'internal' } as const;
			let release!: (value: ExtensionManifest[]) => void;
			const pending = new Promise<ExtensionManifest[]>((resolve) => {
				release = resolve;
			});
			dummyExtensionProvider.getExtensions = async (options) => {
				if (!options) {
					return ordinary.concat(await pending);
				}
				options.deferQuickInsert(pending);
				return ordinary;
			};
			const provider = await extensionProviderToQuickInsertProvider(
				combined
					? combineExtensionProviders([Promise.resolve(dummyExtensionProvider)])
					: dummyExtensionProvider,
				{} as EditorActions,
				{ current: undefined },
			);
			const menu = combined ? combineQuickInsertProviders([provider]) : provider;
			const deferred: Promise<QuickInsertProvider>[] = [];
			const items = await menu.getItems({
				deferQuickInsert: (addition) => deferred.push(addition),
			});
			expect(items).toMatchObject([{ title: 'User item' }]);
			expect(deferred).toHaveLength(1);
			await expect(menu.getComponents?.()).resolves.toHaveLength(1);
			// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
			release([{ ...ordinary[0], key: 'skill', app }]);
			const addition = await deferred[0];
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			await expect(addition.getItems()).resolves.toMatchObject([{ key: 'skill:user-item', app }]);
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			await expect(addition.getComponents?.()).resolves.toMatchObject([{ key: 'skill:user-item' }]);
		});

		it('exposes extension items through the legacy provider when slash command is disabled', async () => {
			mockExpDisabled('platform_editor_slash_command');
			const quickInsertProvider = await extensionProviderToQuickInsertProvider(
				createExtensionProviderWithKeywords(),
				{} as EditorActions,
				{ current: undefined },
			);

			await expect(quickInsertProvider.getItems()).resolves.toEqual([
				expect.objectContaining({
					key: 'keyword-extension:user-item',
					keywords: ['template', 'block'],
					title: 'User item',
				}),
			]);
			await expect(quickInsertProvider.getComponents?.()).resolves.toEqual([]);
		});

		it.each(['template', 'block'])(
			'exposes extension items through the registered provider and matches the %s keyword when slash command is enabled',
			async (query) => {
				mockExpEnabled('platform_editor_slash_command');
				const quickInsertProvider = await extensionProviderToQuickInsertProvider(
					createExtensionProviderWithKeywords(),
					{} as EditorActions,
					{ current: undefined },
				);

				const components = await quickInsertProvider.getComponents?.();
				const component = components?.[0];
				const formatMessage = jest.fn(({ defaultMessage }) => defaultMessage ?? '');

				expect(component).toEqual(
					expect.objectContaining({
						key: 'keyword-extension:user-item',
						type: 'menu-item',
					}),
				);
				expect(component?.match?.({ formatMessage, itemKey: component.key, query })).not.toBeNull();
			},
		);

		it('forwards module visibility to both extension representations', async () => {
			mockExpEnabled('platform_editor_slash_command');
			const isHidden = jest.fn(() => true);
			const extensionProvider = new DefaultExtensionProvider([
				replaceCustomQuickInsertModules(
					createFakeExtensionManifest({
						title: 'Hidden item',
						type: 'com.atlassian.test',
						extensionKey: 'hidden-extension',
					}),
					{ action: jest.fn(), isHidden, key: 'hidden-item', title: 'Hidden item' },
				),
			]);
			const quickInsertProvider = await extensionProviderToQuickInsertProvider(
				extensionProvider,
				{} as EditorActions,
				{ current: undefined },
			);

			const [item] = await quickInsertProvider.getItems();
			const [component] = (await quickInsertProvider.getComponents?.()) ?? [];

			expect(item?.isHidden).toBe(isHidden);
			expect(component?.isHidden?.()).toBe(true);
		});
	});

	it('forwards app identity', async () => {
		const quickInsertProvider = await extensionProviderToQuickInsertProvider(
			dummyExtensionProvider,
			{} as EditorActions,
			{ current: undefined },
		);

		const items = await quickInsertProvider.getItems();

		expect(items).toMatchObject([
			{ app: { key: 'first' }, title: 'First dummy extension' },
			{ app: { key: 'second' }, title: 'Second dummy extension' },
		]);
	});

	it('forwards an extension preview through the legacy quick-insert item', async () => {
		const preview = {
			image: { light: 'https://example.com/preview.png' },
			attribution: { name: 'Example app' },
		};
		const extensionProvider = new DefaultExtensionProvider([
			replaceCustomQuickInsertModules(
				createFakeExtensionManifest({
					title: 'Preview item',
					type: 'com.atlassian.test',
					extensionKey: 'preview-extension',
				}),
				{
					key: 'preview-item',
					title: 'Preview item',
					preview,
					action: jest.fn(),
				},
			),
		]);
		const quickInsertProvider = await extensionProviderToQuickInsertProvider(
			extensionProvider,
			{} as EditorActions,
			{ current: undefined },
		);

		await expect(quickInsertProvider.getItems()).resolves.toEqual([
			expect.objectContaining({ preview, title: 'Preview item' }),
		]);
	});

	it('should create analytics event when inserted', async () => {
		const dummyExtensionProvider = setup();
		const createAnalyticsEvent = jest.fn(() => ({
			fire() {},
		}));
		const quickInsertProvider = await extensionProviderToQuickInsertProvider(
			dummyExtensionProvider,
			{} as EditorActions,
			{ current: undefined },
			createAnalyticsEvent as unknown as CreateUIAnalyticsEvent,
		);

		const items = await quickInsertProvider.getItems();

		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		items[0].action(jest.fn(), {} as EditorState);

		expect(createAnalyticsEvent).toHaveBeenCalledWith(
			expect.objectContaining({
				action: 'inserted',
				actionSubject: 'document',
				actionSubjectId: 'extension',
				attributes: {
					extensionType: 'com.atlassian.forge',
					extensionKey: 'first',
					key: 'first:default',
					inputMethod: 'quickInsert',
				},
				eventType: 'track',
			}),
		);
	});

	it('should have access to the extensionAPI in the action', async () => {
		const createAnalyticsEvent = jest.fn(() => ({
			fire() {},
		}));
		const mockAction = jest.fn();
		const mockAPI = {
			extension: { actions: { api: () => 'fake extension API' } },
		} as unknown as PublicPluginAPI<[ExtensionPlugin]>;
		const dummyExtensionProvider = replaceCustomQuickInsertModules(
			createFakeExtensionManifest({
				title: 'Action that uses extensionAPI',
				type: 'com.atlassian.forge',
				extensionKey: 'action-with-extensionAPI',
			}),
			{
				key: 'default-async',
				action: mockAction,
			},
		);
		const quickInsertProvider = await extensionProviderToQuickInsertProvider(
			setup([dummyExtensionProvider]),
			{
				replaceSelection: () => {},
			} as unknown as EditorActions,
			{ current: mockAPI },
			createAnalyticsEvent as unknown as CreateUIAnalyticsEvent,
		);
		const items = await quickInsertProvider.getItems();

		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		items[2].action(jest.fn(), {} as EditorState);

		expect(mockAction).toHaveBeenCalledWith('fake extension API');
	});

	it('should still run the action in the provider if extension plugin not attached', async () => {
		const createAnalyticsEvent = jest.fn(() => ({
			fire() {},
		}));
		const mockAction = jest.fn();
		const mockAPI = {} as unknown as PublicPluginAPI<[ExtensionPlugin]>;
		const dummyExtensionProvider = replaceCustomQuickInsertModules(
			createFakeExtensionManifest({
				title: 'Action that uses extensionAPI',
				type: 'com.atlassian.forge',
				extensionKey: 'action-with-extensionAPI',
			}),
			{
				key: 'default-async',
				action: mockAction,
			},
		);
		const quickInsertProvider = await extensionProviderToQuickInsertProvider(
			setup([dummyExtensionProvider]),
			{
				replaceSelection: () => {},
			} as unknown as EditorActions,
			{ current: mockAPI },
			createAnalyticsEvent as unknown as CreateUIAnalyticsEvent,
		);
		const items = await quickInsertProvider.getItems();

		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		items[2].action(jest.fn(), {} as EditorState);

		expect(mockAction).toHaveBeenCalled();
	});

	it('should warn when trying to use a method on the extension API', async () => {
		const createAnalyticsEvent = jest.fn(() => ({
			fire() {},
		}));
		const mockAction = jest.fn().mockImplementation((api) => {
			api.editInContextPanel();
		});
		const mockAPI = {} as unknown as PublicPluginAPI<[ExtensionPlugin]>;
		const warnSpy = jest.spyOn(console, 'warn');
		const dummyExtensionProvider = replaceCustomQuickInsertModules(
			createFakeExtensionManifest({
				title: 'Action that uses extensionAPI',
				type: 'com.atlassian.forge',
				extensionKey: 'action-with-extensionAPI',
			}),
			{
				key: 'default-async',
				action: mockAction,
			},
		);
		const quickInsertProvider = await extensionProviderToQuickInsertProvider(
			setup([dummyExtensionProvider]),
			{
				replaceSelection: () => {},
			} as unknown as EditorActions,
			{ current: mockAPI },
			createAnalyticsEvent as unknown as CreateUIAnalyticsEvent,
		);
		const items = await quickInsertProvider.getItems();

		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		items[2].action(jest.fn(), {} as EditorState);

		expect(mockAction).toHaveBeenCalled();
		expect(warnSpy).toHaveBeenCalledWith(
			'Extension plugin not attached to editor - cannot use extension API in editInContextPanel',
		);
	});

	it('should create analytics with inputMethod as toolbar event when inserted', async () => {
		const dummyExtensionProvider = setup();
		const createAnalyticsEvent = jest.fn(() => ({
			fire() {},
		}));
		const quickInsertProvider = await extensionProviderToQuickInsertProvider(
			dummyExtensionProvider,
			{} as EditorActions,
			{ current: undefined },
			createAnalyticsEvent as unknown as CreateUIAnalyticsEvent,
		);

		const items = await quickInsertProvider.getItems();

		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		items[0].action(jest.fn(), {} as EditorState, INPUT_METHOD.TOOLBAR);

		expect(createAnalyticsEvent).toHaveBeenCalledWith(
			expect.objectContaining({
				action: 'inserted',
				actionSubject: 'document',
				actionSubjectId: 'extension',
				attributes: {
					extensionType: 'com.atlassian.forge',
					extensionKey: 'first',
					key: 'first:default',
					inputMethod: 'toolbar',
				},
				eventType: 'track',
			}),
		);
	});

	describe('with an async quickInsert item', () => {
		beforeEach(() => {
			const asyncDummyExtension3 = replaceCustomQuickInsertModules(
				createFakeExtensionManifest({
					title: 'Async dummy extension',
					type: 'com.atlassian.forge',
					extensionKey: 'async',
				}),
				{
					key: 'default-async',
					action: () =>
						Promise.resolve({
							__esModule: true,
							default: { type: 'br' },
						}),
				},
			);

			dummyExtensionProvider = setup([asyncDummyExtension3]);
		});

		it('should create analytics event when inserted async', async () => {
			const createAnalyticsEvent = jest.fn(() => ({
				fire() {},
			}));
			const mockAPI = { extension: { actions: { api: () => ({}) } } } as PublicPluginAPI<
				[ExtensionPlugin]
			>;
			const quickInsertProvider = await extensionProviderToQuickInsertProvider(
				dummyExtensionProvider,
				{
					replaceSelection: () => {},
				} as unknown as EditorActions,
				{
					current: mockAPI,
				},
				createAnalyticsEvent as unknown as CreateUIAnalyticsEvent,
			);

			const items = await quickInsertProvider.getItems();

			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			items[2].action(jest.fn(), {} as EditorState);

			// We need to wait for the next tick, to resolve the external module.
			await new Promise((resolve) => process.nextTick(resolve));

			expect(createAnalyticsEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'inserted',
					actionSubject: 'document',
					actionSubjectId: 'extension',
					attributes: {
						extensionKey: 'async',
						extensionType: 'com.atlassian.forge',
						key: 'async:default-async',
						inputMethod: 'quickInsert',
					},
					eventType: 'track',
				}),
			);
		});

		it('should add the insertLocation attribute as the parent node for text selection', async () => {
			const dummyExtensionProvider = setup();
			const createAnalyticsEvent = jest.fn(() => ({
				fire() {},
			}));
			const quickInsertProvider = await extensionProviderToQuickInsertProvider(
				dummyExtensionProvider,
				{} as EditorActions,
				{ current: undefined },
				createAnalyticsEvent as unknown as CreateUIAnalyticsEvent,
			);

			jest.mocked(findInsertLocation).mockReturnValue('panel');

			const items = await quickInsertProvider.getItems();

			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			items[0].action(jest.fn(), {} as EditorState);

			expect(createAnalyticsEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'inserted',
					actionSubject: 'document',
					actionSubjectId: 'extension',
					attributes: {
						extensionType: 'com.atlassian.forge',
						extensionKey: 'first',
						key: 'first:default',
						inputMethod: 'quickInsert',
						insertLocation: 'panel',
					},
					eventType: 'track',
				}),
			);
		});
	});

	describe('key parsing & passthrough via `getItems()`', () => {
		it('should include key property', async () => {
			const quickInsertProvider = await extensionProviderToQuickInsertProvider(
				dummyExtensionProvider,
				{} as EditorActions,
				{ current: undefined },
			);

			const items = await quickInsertProvider.getItems();

			expect(items[0]).toHaveProperty('key', 'first:default');
			expect(items[1]).toHaveProperty('key', 'second:default');
		});
	});

	describe('lozenge passthrough via `getItems()`', () => {
		it('should include lozenge on quick insert item when extension module has lozenge', async () => {
			const lozengeContent = 'New';
			const extensionWithLozenge = replaceCustomQuickInsertModules(
				createFakeExtensionManifest({
					title: 'Extension with lozenge',
					type: 'com.atlassian.forge',
					extensionKey: 'with-lozenge',
				}),
				{
					key: 'default',
					action: jest.fn(),
					lozenge: lozengeContent,
				},
			);

			const provider = setup([extensionWithLozenge]);

			const quickInsertProvider = await extensionProviderToQuickInsertProvider(
				provider,
				{} as EditorActions,
				{ current: undefined },
			);

			const items = await quickInsertProvider.getItems();

			// First two items are from default dummy extensions, third is our custom one
			expect(items[2]).toHaveProperty('lozenge', lozengeContent);
		});
	});

	describe('priority parsing & passthrough via `getItems()`', () => {
		it('should include priority property when priority is set', async () => {
			// Create extensions with priority values
			const extensionWithPriority1 = replaceCustomQuickInsertModules(
				createFakeExtensionManifest({
					title: 'Extension with priority 100',
					type: 'com.atlassian.forge',
					extensionKey: 'priority-high',
				}),
				{
					key: 'default',
					priority: 100,
					action: jest.fn(),
				},
			);

			const extensionWithPriority2 = replaceCustomQuickInsertModules(
				createFakeExtensionManifest({
					title: 'Extension with priority 50',
					type: 'com.atlassian.forge',
					extensionKey: 'priority-medium',
				}),
				{
					key: 'default',
					priority: 50,
					action: jest.fn(),
				},
			);

			const priorityExtensionProvider = setup([extensionWithPriority1, extensionWithPriority2]);

			const quickInsertProvider = await extensionProviderToQuickInsertProvider(
				priorityExtensionProvider,
				{} as EditorActions,
				{ current: undefined },
			);

			const items = await quickInsertProvider.getItems();

			// Check that priority is included for extensions that have it set
			expect(items[2]).toHaveProperty('priority', 100);
			expect(items[3]).toHaveProperty('priority', 50);
		});

		it('should set priority to undefined when priority is not set', async () => {
			const quickInsertProvider = await extensionProviderToQuickInsertProvider(
				dummyExtensionProvider,
				{} as EditorActions,
				{ current: undefined },
			);

			const items = await quickInsertProvider.getItems();

			// Check that priority is undefined when not set on extension modules
			expect(items[0]).toHaveProperty('priority', undefined);
			expect(items[1]).toHaveProperty('priority', undefined);
		});
	});
});
