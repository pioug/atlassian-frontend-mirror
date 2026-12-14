const mockStopMeasureDuration = 1234;

jest.mock('@atlaskit/editor-common/performance-measures', () => ({
	...jest.requireActual<object>('@atlaskit/editor-common/performance-measures'),
	startMeasure: jest.fn(),
	stopMeasure: jest.fn(
		(measureName: string, onMeasureComplete?: (duration: number, startTime: number) => void) => {
			onMeasureComplete && onMeasureComplete(mockStopMeasureDuration, 1);
		},
	),
}));

// Ignored via go/ees005
// eslint-disable-next-line no-var
var mockUuid = '12345abcdef';
jest.mock('uuid', () => ({
	__esModule: true,
	v4: jest.fn(() => mockUuid),
}));

jest.mock('@atlaskit/editor-common/provider-factory/provider-factory');

jest.mock('@compiled/react/runtime', () => ({
	...jest.requireActual('@compiled/react/runtime'),
	CC: ({ children }: { children: React.ReactNode }) => children,
}));

// Use fake timers otherwise `setInterval` called from ComposableEditor is an open handle that prevents
// the test from closing.
// Invoked here: packages/editor/editor-common/src/utils/browser-extensions.ts
jest.useFakeTimers();

const { ActivityResource } = jest.createMockFromModule<typeof ActivityProviderModule>(
	'@atlaskit/activity-provider',
);

import React from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import { shouldIgnoreLog } from '@af/suppress-react-warnings';
import type * as ActivityProviderModule from '@atlaskit/activity-provider';
import type { GasPurePayload, GasPureScreenEventPayload } from '@atlaskit/analytics-gas-types';
import FabricAnalyticsListeners from '@atlaskit/analytics-listeners/FabricAnalyticsListeners';
import type { AnalyticsWebClient } from '@atlaskit/analytics-listeners/types';
import { EDITOR_APPEARANCE_CONTEXT } from '@atlaskit/analytics-namespaced-context/FabricEditorAnalyticsContext';
import type { ExtensionProvider } from '@atlaskit/editor-common/extensions/extension-provider';
import * as measure from '@atlaskit/editor-common/performance-measures';
import ProviderFactory from '@atlaskit/editor-common/provider-factory/provider-factory';
import type { QuickInsertProvider } from '@atlaskit/editor-common/provider-factory/quick-insert-provider';
import type { EditorAppearance } from '@atlaskit/editor-common/types/editor-appearance';
import type { QuickInsertOptions } from '@atlaskit/editor-common/types/quick-insert';
import type { MediaOptions } from '@atlaskit/editor-plugin-media/types';
// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import { analyticsClient } from '@atlaskit/editor-test-helpers/analytics-client-mock';
// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import sendKeyToPm from '@atlaskit/editor-test-helpers/send-key-to-pm';

import Editor from '../../editor';
import { EditorActions } from '../../index';
import * as featureFlagsFromProps from '../../utils/feature-flags-from-props';
import measurements from '../../utils/performance/measure-enum';
import { name as packageName, version as packageVersion } from '../../version-wrapper';

describe(`Editor`, () => {
	describe('errors', () => {
		it('should not have any unknown console errors on mount', () => {
			const knownErrors = [
				'The pseudo class ":first-child" is potentially',
				'The pseudo class ":' + 'nth-child" is potentially',
				'Could not parse CSS stylesheet', // JSDOM version (22) doesn't support the new @container CSS rule
			];
			jest.clearAllMocks();
			const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
			const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
			render(<Editor allowAnalyticsGASV3 />);
			const calls = consoleErrorSpy.mock.calls
				.filter((call) => !shouldIgnoreLog(call))
				.map((call) => call[0])
				.filter((call) => {
					const callMessage = typeof call === 'string' ? call : call.message;
					return !knownErrors.some((error) => callMessage.startsWith(error));
				});
			expect(calls.length).toBe(0);
			consoleErrorSpy.mockRestore();
			consoleWarnSpy.mockRestore();
		});
	});

	describe('callbacks', () => {
		beforeEach(() => {
			jest.spyOn(global.console, 'error').mockImplementation();
			jest.spyOn(global.console, 'warn').mockImplementation();
		});
		afterEach(() => {
			(global.console.error as jest.Mock).mockRestore();
			(global.console.warn as jest.Mock).mockRestore();
		});
		it('should fire onChange when text is inserted', async () => {
			let instance: EditorActions | undefined;
			const handleChange = jest.fn();

			const getEditorInstance = (editorInstance: EditorActions) => {
				instance = editorInstance;
			};

			render(<Editor onChange={handleChange} onEditorReady={getEditorInstance} />);

			instance?.appendText('hello');
			expect(handleChange).toHaveBeenCalled();

			await expect(document.body).toBeAccessible();
		});

		describe('Comment appearance', () => {
			it('should fire onSave when Save is clicked', async () => {
				const handleSave = jest.fn();
				render(<Editor onSave={handleSave} appearance="comment" />);

				const saveButton = screen.getByRole('button', { name: 'Save' });
				fireEvent.click(saveButton);
				expect(handleSave).toHaveBeenCalled();

				await expect(document.body).toBeAccessible();
			});

			it('should minHeight default 150px', async () => {
				const { container } = render(<Editor appearance="comment" />);

				const editorElement = container.getElementsByClassName('akEditor');

				expect(editorElement.length).toBe(1);
				expect(editorElement[0]).toHaveStyle('min-height: 150px');

				await expect(document.body).toBeAccessible();
			});

			it('should set minHeight', async () => {
				const { container } = render(<Editor appearance="comment" minHeight={250} />);

				const editorElement = container.getElementsByClassName('akEditor');

				expect(editorElement.length).toBe(1);
				expect(editorElement[0]).toHaveStyle('min-height: 250px');

				await expect(document.body).toBeAccessible();
			});

			it('should set minHeight for chromeless', async () => {
				render(<Editor appearance="chromeless" minHeight={250} />);

				const editorElement = screen.getByTestId('chromeless-editor');

				expect(editorElement).toHaveStyle('min-height: 250px');

				await expect(document.body).toBeAccessible();
			});

			it('should warn once when minHeight is set for full-page across StrictMode renders', async () => {
				const consoleWarnSpy = global.console.warn as jest.Mock;
				const { rerender } = render(
					<React.StrictMode>
						<Editor appearance="full-page" minHeight={200} />
					</React.StrictMode>,
				);

				rerender(
					<React.StrictMode>
						<Editor appearance="full-page" minHeight={200} />
					</React.StrictMode>,
				);
				rerender(
					<React.StrictMode>
						<Editor appearance="full-page" minHeight={250} />
					</React.StrictMode>,
				);

				expect(
					consoleWarnSpy.mock.calls.filter(
						([message]) =>
							message ===
							'minHeight only supports editor appearance chromeless and comment for Editor',
					),
				).toHaveLength(1);

				await expect(document.body).toBeAccessible();
			});

			it('should warn when the appearance changes from supported to unsupported', async () => {
				const consoleWarnSpy = global.console.warn as jest.Mock;
				const { rerender } = render(<Editor appearance="comment" minHeight={200} />);

				expect(consoleWarnSpy).not.toHaveBeenCalledWith(
					'minHeight only supports editor appearance chromeless and comment for Editor',
				);

				rerender(<Editor appearance="full-page" minHeight={200} />);

				expect(consoleWarnSpy).toHaveBeenCalledWith(
					'minHeight only supports editor appearance chromeless and comment for Editor',
				);

				await expect(document.body).toBeAccessible();
			});

			it.each<EditorAppearance>(['comment', 'chromeless'])(
				'should not warn when minHeight is set for %s',
				async (appearance) => {
					const consoleWarnSpy = global.console.warn as jest.Mock;
					render(<Editor appearance={appearance} minHeight={200} />);

					expect(consoleWarnSpy).not.toHaveBeenCalledWith(
						'minHeight only supports editor appearance chromeless and comment for Editor',
					);

					await expect(document.body).toBeAccessible();
				},
			);

			it('should fire onCancel when Cancel is clicked', async () => {
				const cancelled = jest.fn();
				render(<Editor onCancel={cancelled} appearance="comment" />);

				const cancelButton = screen.getByRole('button', { name: 'Cancel' });
				fireEvent.click(cancelButton);
				expect(cancelled).toHaveBeenCalled();

				await expect(document.body).toBeAccessible();
			});

			// When maxHeight is set, content area should have overflow-y as auto
			// So when content exceeds maxHeight, content area should show vertical scroll
			it('content area should have overflow-y as auto when maxHeight is set', async () => {
				const { container } = render(<Editor appearance="comment" maxHeight={500} />);

				const editorElement = container.getElementsByClassName('ak-editor-content-area');

				expect(editorElement.length).toBe(1);
				expect(editorElement[0]).toHaveCompiledCss({ overflowY: 'auto' });

				await expect(document.body).toBeAccessible();
			});
		});

		it('should fire onEditorReady when ready', async () => {
			const onEditorReady = jest.fn();
			render(<Editor onEditorReady={onEditorReady} />);

			expect(onEditorReady).toHaveBeenCalled();

			await expect(document.body).toBeAccessible();
		});
	});

	describe('react-intl', () => {
		beforeEach(() => {
			jest.spyOn(global.console, 'error').mockImplementation();
			jest.spyOn(global.console, 'warn').mockImplementation();
		});
		afterEach(() => {
			(global.console.error as jest.Mock).mockRestore();
			(global.console.warn as jest.Mock).mockRestore();
		});
		describe('when IntlProvider is not in component ancestry', () => {
			const renderEditor = () => render(<Editor onSave={() => {}} />);
			it('should not throw an error', async () => {
				expect(() => renderEditor()).not.toThrow();

				await expect(document.body).toBeAccessible();
			});
			it('should setup a default IntlProvider with locale "en"', async () => {
				renderEditor();
				const saveButton = screen.getByTestId('comment-save-button');
				expect(saveButton.textContent).toBe('Save');

				await expect(document.body).toBeAccessible();
			});
		});
		describe('when IntlProvider is in component ancestry', () => {
			const renderEditorWithIntl = () =>
				render(
					<IntlProvider locale="es" messages={{ 'fabric.editor.saveButton': 'Guardar' }}>
						<Editor onSave={() => {}} />
					</IntlProvider>,
				);
			it('should not throw an error', async () => {
				expect(() => renderEditorWithIntl()).not.toThrow();

				await expect(document.body).toBeAccessible();
			});
			it('should use the provided IntlProvider, and not setup a default IntlProvider', async () => {
				renderEditorWithIntl();
				const saveButton = screen.getByTestId('comment-save-button');
				expect(saveButton.textContent).toBe('Guardar');

				await expect(document.body).toBeAccessible();
			});
		});
	});

	describe('save on enter', () => {
		beforeEach(() => {
			jest.spyOn(global.console, 'error').mockImplementation();
			jest.spyOn(global.console, 'warn').mockImplementation();
		});
		afterEach(() => {
			(global.console.error as jest.Mock).mockRestore();
			(global.console.warn as jest.Mock).mockRestore();
		});
		it('should fire onSave when user presses Enter', async () => {
			let instance: EditorActions | undefined;
			const handleSave = jest.fn();

			const getEditorInstance = (editorInstance: EditorActions) => {
				instance = editorInstance;
			};

			render(<Editor onSave={handleSave} saveOnEnter onEditorReady={getEditorInstance} />);

			const view = instance?._privateGetEditorView();

			if (view) {
				sendKeyToPm(view, 'Enter');
			}
			expect(handleSave).toHaveBeenCalled();

			await expect(document.body).toBeAccessible();
		});
	});

	describe('submit-editor (save on mod-enter)', () => {
		beforeEach(() => {
			jest.spyOn(global.console, 'error').mockImplementation();
			jest.spyOn(global.console, 'warn').mockImplementation();
		});
		afterEach(() => {
			(global.console.error as jest.Mock).mockRestore();
			(global.console.warn as jest.Mock).mockRestore();
		});
		it('should fire onSave when user presses Enter', async () => {
			let instance: EditorActions | undefined;
			const handleSave = jest.fn();

			const getEditorInstance = (editorInstance: EditorActions) => {
				instance = editorInstance;
			};

			render(<Editor onSave={handleSave} saveOnEnter onEditorReady={getEditorInstance} />);

			const view = instance?._privateGetEditorView();

			if (view) {
				sendKeyToPm(view, 'Mod-Enter');
			}
			expect(handleSave).toHaveBeenCalled();

			await expect(document.body).toBeAccessible();
		});
	});

	describe('analytics', () => {
		beforeEach(() => {
			jest.spyOn(global.console, 'error').mockImplementation();
			jest.spyOn(global.console, 'warn').mockImplementation();
		});
		afterEach(() => {
			(global.console.error as jest.Mock).mockRestore();
			(global.console.warn as jest.Mock).mockRestore();
		});
		const mockAnalyticsClient = (
			analyticsAppearance: EDITOR_APPEARANCE_CONTEXT,
		): AnalyticsWebClient => {
			const analyticsEventHandler = (event: GasPurePayload | GasPureScreenEventPayload) => {
				expect(event.attributes).toMatchObject({
					appearance: analyticsAppearance,
					packageName,
					packageVersion,
					componentName: 'editorCore',
				});
			};

			return analyticsClient(analyticsEventHandler);
		};

		const appearances: {
			analyticsAppearance: EDITOR_APPEARANCE_CONTEXT;
			appearance: EditorAppearance;
		}[] = [
			{
				appearance: 'full-page',
				analyticsAppearance: EDITOR_APPEARANCE_CONTEXT.FIXED_WIDTH,
			},
			{
				appearance: 'comment',
				analyticsAppearance: EDITOR_APPEARANCE_CONTEXT.COMMENT,
			},
			{
				appearance: 'full-width',
				analyticsAppearance: EDITOR_APPEARANCE_CONTEXT.FULL_WIDTH,
			},
		];
		appearances.forEach((appearance) => {
			it(`adds appearance analytics context to all editor events for ${appearance.appearance} editor`, async () => {
				// editor fires an editor started event that should trigger the listener from
				// just mount the component
				render(
					<FabricAnalyticsListeners client={mockAnalyticsClient(appearance.analyticsAppearance)}>
						<Editor appearance={appearance.appearance} allowAnalyticsGASV3 />
					</FabricAnalyticsListeners>,
				);

				await expect(document.body).toBeAccessible();
			});
		});

		describe('onEditorReady prop', () => {
			it('should dispatch an onEditorReadyCallback event after the editor has called the onEditorReady callback', (done) => {
				const mockAnalyticsClient = (done: jest.DoneCallback): AnalyticsWebClient => {
					const analyticsEventHandler = (event: GasPurePayload | GasPureScreenEventPayload) => {
						expect(event).toEqual(
							expect.objectContaining({
								action: 'onEditorReadyCallback',
								actionSubject: 'editor',
								attributes: expect.objectContaining({
									// Check the duration (in this case supplied by the mock) is sent correctly
									duration: mockStopMeasureDuration,
								}),
							}),
						);
						done();
					};
					return analyticsClient(analyticsEventHandler);
				};
				render(
					<FabricAnalyticsListeners client={mockAnalyticsClient(done)}>
						<Editor
							allowAnalyticsGASV3={true}
							// If no onEditorReady callback is given, the analytics event is not sent.
							onEditorReady={() => {}}
						/>
					</FabricAnalyticsListeners>,
				);
			});
		});

		describe('running the constructor once', () => {
			it('should start measure', async () => {
				const startMeasureSpy = jest.spyOn(measure, 'startMeasure');
				render(<Editor />);

				expect(startMeasureSpy).toHaveBeenCalledWith(measurements.EDITOR_MOUNTED);
				startMeasureSpy.mockRestore();

				await expect(document.body).toBeAccessible();
			});
		});
	});

	describe('providerFactory passed to ReactEditorView', () => {
		beforeEach(() => {
			jest.spyOn(global.console, 'error').mockImplementation();
			jest.spyOn(global.console, 'warn').mockImplementation();
		});
		afterEach(() => {
			(global.console.error as jest.Mock).mockRestore();
			(global.console.warn as jest.Mock).mockRestore();
		});

		it('should call setProvider with providers', async () => {
			const setProviderSpy = jest.spyOn(ProviderFactory.prototype, 'setProvider');
			setProviderSpy.mockClear();
			const activityProviderPromise = Promise.resolve(
				new ActivityResource('some-url', 'some-cloud-id'),
			);
			// These fixtures only need to preserve provider identity.
			const mentionProviderPromise = Promise.resolve({} as any);
			const contextIdentifierProviderPromise = Promise.resolve({} as any);
			const collabEditProviderPromise = Promise.resolve({} as any);
			const presenceProviderPromise = Promise.resolve({} as any);
			const macroProviderPromise = Promise.resolve({} as any);
			const legacyImageUploadProviderPromise = Promise.resolve({} as any);
			const mediaOptions: MediaOptions = {
				provider: Promise.resolve({} as any),
			};
			const getQuickInsertItems = jest.fn().mockResolvedValue([]);
			const quickInsertProvider: QuickInsertProvider = {
				getItems: getQuickInsertItems,
			};
			const quickInsert: QuickInsertOptions = {
				provider: Promise.resolve(quickInsertProvider),
			};

			const extensionProviderProps: ExtensionProvider = {
				getAutoConverter: () => Promise.resolve([]),
				getExtension: () => Promise.resolve(undefined),
				getExtensions: () => Promise.resolve([]),
				search: () => Promise.resolve([]),
			};

			render(
				<Editor
					activityProvider={activityProviderPromise}
					mentionProvider={mentionProviderPromise}
					contextIdentifierProvider={contextIdentifierProviderPromise}
					collabEditProvider={collabEditProviderPromise}
					presenceProvider={presenceProviderPromise}
					macroProvider={macroProviderPromise}
					legacyImageUploadProvider={legacyImageUploadProviderPromise}
					media={mediaOptions}
					quickInsert={quickInsert}
					extensionProviders={[extensionProviderProps]}
				/>,
			);

			expect(setProviderSpy).toHaveBeenCalledTimes(10);
			expect(setProviderSpy).toHaveBeenNthCalledWith(1, 'mentionProvider', mentionProviderPromise);
			expect(setProviderSpy).toHaveBeenNthCalledWith(
				2,
				'contextIdentifierProvider',
				contextIdentifierProviderPromise,
			);
			expect(setProviderSpy).toHaveBeenNthCalledWith(
				3,
				'imageUploadProvider',
				legacyImageUploadProviderPromise,
			);
			expect(setProviderSpy).toHaveBeenNthCalledWith(
				4,
				'collabEditProvider',
				collabEditProviderPromise,
			);
			expect(setProviderSpy).toHaveBeenNthCalledWith(
				5,
				'activityProvider',
				activityProviderPromise,
			);
			expect(setProviderSpy).toHaveBeenNthCalledWith(
				7,
				'presenceProvider',
				presenceProviderPromise,
			);
			expect(setProviderSpy).toHaveBeenNthCalledWith(8, 'macroProvider', macroProviderPromise);

			// extensionProvider is going to be a generated in packages/editor/editor-common/src/extensions/combine-extension-providers.ts
			// and there is nothing to compare it with
			expect(setProviderSpy).toHaveBeenNthCalledWith(9, 'extensionProvider', expect.any(Object));
			expect(setProviderSpy).toHaveBeenNthCalledWith(
				10,
				'quickInsertProvider',
				expect.any(Promise),
			);

			// The combined provider must still delegate to the supplied quick-insert provider.
			const registeredQuickInsertPromise = setProviderSpy.mock.calls.find(
				([name]) => name === 'quickInsertProvider',
			)?.[1];
			const combinedQuickInsertProvider =
				(await registeredQuickInsertPromise) as QuickInsertProvider;

			await combinedQuickInsertProvider.getItems();
			expect(getQuickInsertItems).toHaveBeenCalled();

			setProviderSpy.mockRestore();

			await expect(document.body).toBeAccessible();
		});

		describe('destroy the provider factory', () => {
			beforeEach(() => {
				jest.clearAllMocks();
			});

			it('should destroy if unmounting', async () => {
				const destroySpy = jest.spyOn(ProviderFactory.prototype, 'destroy');
				const { unmount } = render(<Editor />);
				unmount();
				expect(destroySpy).toHaveBeenCalledTimes(1);
				destroySpy.mockRestore();

				await expect(document.body).toBeAccessible();
			});

			it('should not destroy the provider if not unmounting', async () => {
				const destroySpy = jest.spyOn(ProviderFactory.prototype, 'destroy');
				const { rerender } = render(<Editor />);
				rerender(<Editor placeholder="different" />);
				expect(destroySpy).toHaveBeenCalledTimes(0);
				destroySpy.mockRestore();

				await expect(document.body).toBeAccessible();
			});
		});

		it('should unregister editor actions if unmounting', async () => {
			const unregisterSpy = jest.spyOn(EditorActions.prototype, '_privateUnregisterEditor');
			const onEditorReady = jest.fn<void, [EditorActions]>();
			const { unmount } = render(<Editor onEditorReady={onEditorReady} />);
			const editorView = onEditorReady.mock.calls[0][0]._privateGetEditorView();

			expect(editorView).toBeDefined();
			unmount();
			expect(unregisterSpy).toHaveBeenCalledWith(editorView);
			unregisterSpy.mockRestore();

			await expect(document.body).toBeAccessible();
		});

		it('should not unregister editor actions if not unmounting', async () => {
			const unregisterSpy = jest.spyOn(EditorActions.prototype, '_privateUnregisterEditor');
			render(<Editor />);
			expect(unregisterSpy).toHaveBeenCalledTimes(0);
			unregisterSpy.mockRestore();

			await expect(document.body).toBeAccessible();
		});
	});
});

describe('setting default props as expected', () => {
	beforeEach(() => {
		jest.spyOn(global.console, 'error').mockImplementation();
		jest.spyOn(global.console, 'warn').mockImplementation();
	});
	afterEach(() => {
		(global.console.error as jest.Mock).mockRestore();
		(global.console.warn as jest.Mock).mockRestore();
	});
	it('should have default undefined feature flag object', () => {
		const componentSpy = jest.spyOn(featureFlagsFromProps, 'createFeatureFlagsFromProps');
		render(<Editor />);

		// If it's the default behaviour when we check the featureFlags
		// in the Editor this should be true.
		expect(componentSpy).toHaveBeenLastCalledWith(undefined);
	});

	it('should receive feature flags if passed', async () => {
		const componentSpy = jest.spyOn(featureFlagsFromProps, 'createFeatureFlagsFromProps');
		render(<Editor featureFlags={{ errorBoundaryDocStructure: true }} />);

		expect(componentSpy).toHaveBeenLastCalledWith(
			expect.objectContaining({ errorBoundaryDocStructure: true }),
		);

		await expect(document.body).toBeAccessible();
	});
});
