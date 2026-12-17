import React from 'react';

import { EditorPresetBuilder } from '@atlaskit/editor-common/preset/builder';
import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import type { EditorAppearance } from '@atlaskit/editor-common/types/editor-appearance';
import type { NextEditorPlugin } from '@atlaskit/editor-common/types/next-editor-plugin';
import { basePlugin } from '@atlaskit/editor-plugins/base';
import { featureFlagsPlugin } from '@atlaskit/editor-plugins/feature-flags';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { resetAllExperiments } from '@atlassian/experiment-test-utils/reset-all-experiments';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';

import createUniversalPreset from '../../../presets/universal';
import { RenderTracking } from '../../../utils/performance/components/RenderTracking';
import { ComposableEditor } from '../../composable-editor';

jest.mock('../../../utils/performance/components/RenderTracking', () => {
	return { RenderTracking: jest.fn(() => null) };
});

describe('ComposableEditor', () => {
	afterEach(jest.clearAllMocks);
	describe('render with presets passed in', () => {
		it.each([true, false])(
			'checks the autofocus guard at editor readiness (guarded: %s)',
			(guarded) => {
				const preset = new EditorPresetBuilder().add(basePlugin);
				const autoFocusGuard = (editor: HTMLElement) =>
					editor.ownerDocument.activeElement?.tagName !== 'A';
				render(
					<>
						<a href="#rule">View rule</a>
						<ComposableEditor
							appearance="chromeless"
							preset={preset}
							shouldFocus
							autoFocusGuard={guarded ? autoFocusGuard : undefined}
							onEditorReady={() => screen.getByRole('link', { name: 'View rule' }).focus()}
						/>
					</>,
				);
				if (guarded) {
					expect(screen.getByRole('link', { name: 'View rule' })).toHaveFocus();
				} else {
					expect(document.activeElement).toHaveClass('ProseMirror');
				}
			},
		);

		it('should capture and report a11y violations', async () => {
			const preset = createUniversalPreset({
				appearance: 'full-page',
				props: { paste: {} },
				featureFlags: {},
			});
			const { container } = render(<ComposableEditor preset={preset} />);

			await expect(container).toBeAccessible();
		});

		it('should render correctly with the preset prop', () => {
			const preset = createUniversalPreset({
				appearance: 'full-page',
				props: { paste: {} },
				featureFlags: {},
			});
			const { container } = render(<ComposableEditor preset={preset} />);
			const editorElement = container.getElementsByClassName('akEditor');
			expect(editorElement.length).toBe(1);
		});

		it('should not throw if passing a Preset that contains the base plugin', () => {
			const preset = new EditorPresetBuilder().add([featureFlagsPlugin, {}]).add(basePlugin);

			expect(() => {
				render(<ComposableEditor preset={preset} />);
			}).not.toThrow();
		});
	});

	it.each([
		{
			assignment: 'control',
			mockExperiment: mockExpDisabled,
			mockUpdatedExperiment: mockExpEnabled,
		},
		{
			assignment: 'treatment',
			mockExperiment: mockExpEnabled,
			mockUpdatedExperiment: mockExpDisabled,
		},
	])(
		'updates analytics enrichment without remounting when starting in $assignment',
		({ mockExperiment, mockUpdatedExperiment }) => {
			mockExperiment('platform_editor_first_in_activity_session');
			const preset = new EditorPresetBuilder().add([featureFlagsPlugin, {}]).add(basePlugin);
			const onEditorReady = jest.fn();
			const onDestroy = jest.fn();

			const { rerender } = render(
				<ComposableEditor preset={preset} onEditorReady={onEditorReady} onDestroy={onDestroy} />,
			);

			expect(onEditorReady).toHaveBeenCalledTimes(1);

			resetAllExperiments();
			mockUpdatedExperiment('platform_editor_first_in_activity_session');
			rerender(
				<ComposableEditor preset={preset} onEditorReady={onEditorReady} onDestroy={onDestroy} />,
			);

			expect(onDestroy).not.toHaveBeenCalled();
			expect(onEditorReady).toHaveBeenCalledTimes(1);
		},
	);

	it('should not render RenderTracking when platform_editor_enable_rerender_tracking is disabled', () => {
		mockExpDisabled('platform_editor_enable_rerender_tracking');
		const preset = createUniversalPreset({
			appearance: 'full-page',
			props: { paste: {} },
			featureFlags: {},
		});

		render(<ComposableEditor preset={preset} />);

		expect(RenderTracking).toHaveBeenCalledTimes(0);
		expect(RenderTracking).not.toHaveBeenCalledWith(
			expect.objectContaining({
				actionSubject: 'editor',
			}),
		);
	});

	it('should render RenderTracking when platform_editor_enable_rerender_tracking is enabled', () => {
		mockExpEnabled('platform_editor_enable_rerender_tracking');
		const preset = createUniversalPreset({
			appearance: 'full-page',
			props: { paste: {} },
			featureFlags: {},
		});

		render(<ComposableEditor preset={preset} />);

		expect(RenderTracking).toHaveBeenCalled();
	});
});

// Check typing of `ComposableEditor` is as expected
function EditorTyping() {
	// @ts-expect-error no preset prop
	const test1 = <ComposableEditor />;

	const test2 = (
		// @ts-expect-error no allow-* props
		<ComposableEditor preset={new EditorPresetBuilder()} allowDate={true} />
	);

	const test4 = (
		<ComposableEditor
			preset={new EditorPresetBuilder()}
			// @ts-expect-error no allow-* props
			allowTextAlignment={true}
		/>
	);

	const test5 = (
		<ComposableEditor
			preset={new EditorPresetBuilder()}
			// @ts-expect-error no allow-* props
			allowTables={true}
		/>
	);

	const test6 = (
		<ComposableEditor
			preset={new EditorPresetBuilder()}
			// @ts-expect-error no allow-* props
			allowTextColor={true}
		/>
	);

	const test7 = (
		<ComposableEditor
			preset={new EditorPresetBuilder()}
			// @ts-expect-error no insertMenuItems
			insertMenuItems={[]}
		/>
	);

	const test8 = (
		<ComposableEditor
			preset={new EditorPresetBuilder()}
			// @ts-expect-error no UNSAFE_cards
			UNSAFE_cards={null}
		/>
	);

	const test9 = (
		<ComposableEditor
			preset={new EditorPresetBuilder()}
			// @ts-expect-error no smartLinks
			smartLinks={null}
		/>
	);

	const test10 = (
		<ComposableEditor
			preset={new EditorPresetBuilder()}
			// @ts-expect-error no allow-* props
			allowAnalyticsGASV3={true}
		/>
	);

	const test11 = (
		<ComposableEditor
			preset={new EditorPresetBuilder()}
			// @ts-expect-error no codeBlock
			codeBlock={null}
		/>
	);

	const test12 = (
		<ComposableEditor
			preset={new EditorPresetBuilder()}
			// @ts-expect-error no textFormatting
			textFormatting={null}
		/>
	);

	// eslint-disable-next-line
	console.log(test1);

	// eslint-disable-next-line
	console.log(test2);

	// eslint-disable-next-line
	console.log(test4);

	// eslint-disable-next-line
	console.log(test5);

	// eslint-disable-next-line
	console.log(test6);

	// eslint-disable-next-line
	console.log(test7);

	// eslint-disable-next-line
	console.log(test8);

	// eslint-disable-next-line
	console.log(test9);

	// eslint-disable-next-line
	console.log(test10);

	// eslint-disable-next-line
	console.log(test11);

	// eslint-disable-next-line
	console.log(test12);
}

// eslint-disable-next-line
console.log(typeof EditorTyping);

// This is checked inside ProseMirror's plugin view initialization, before onEditorReady.
const renderAndObserveInitialAttributes = (
	appearance: EditorAppearance,
	allowEmbedDisplayAsBlock: boolean | undefined,
) => {
	const observeInitialAttributes = jest.fn();
	const attributeProbe: NextEditorPlugin<'attributeProbe'> = () => ({
		name: 'attributeProbe',
		pmPlugins: () => [
			{
				name: 'attributeProbe',
				plugin: () =>
					new SafePlugin({
						view(view) {
							observeInitialAttributes({
								container: view.dom
									.closest('[data-testid="editor-content-container"]')
									?.getAttribute('data-embed-display-as-block'),
								proseMirror: view.dom.getAttribute('data-embed-display-as-block'),
							});
							return {};
						},
					}),
			},
		],
	});
	const preset = createUniversalPreset({
		appearance,
		props: { linking: { smartLinks: { allowEmbeds: true, allowEmbedDisplayAsBlock } } },
		featureFlags: {},
	}).add(attributeProbe);

	render(<ComposableEditor preset={preset} appearance={appearance} />);

	expect(observeInitialAttributes).toHaveBeenCalledTimes(1);
	return observeInitialAttributes.mock.calls[0][0];
};

describe.each<EditorAppearance>(['full-page', 'comment', 'chromeless'])(
	'embed display attribute in %s appearance',
	(appearance) => {
		it.each([true, false, undefined])(
			'is present at plugin initialization only when opted in (%s)',
			(allowEmbedDisplayAsBlock) => {
				mockExpEnabled('platform_editor_add_allow_embed_display_as_block');

				expect(renderAndObserveInitialAttributes(appearance, allowEmbedDisplayAsBlock)).toEqual({
					container: allowEmbedDisplayAsBlock ? 'true' : null,
					proseMirror: null,
				});
			},
		);

		it('is absent when platform_editor_add_allow_embed_display_as_block is off', () => {
			mockExpDisabled('platform_editor_add_allow_embed_display_as_block');

			expect(renderAndObserveInitialAttributes(appearance, true)).toEqual({
				container: null,
				proseMirror: null,
			});
		});
	},
);
