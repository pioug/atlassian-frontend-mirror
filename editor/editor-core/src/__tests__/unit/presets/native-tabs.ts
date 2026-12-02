import { EditorPresetBuilder } from '@atlaskit/editor-common/preset/builder';
import { blockControlsPlugin } from '@atlaskit/editor-plugin-block-controls/blockControlsPlugin';
import { selectionPlugin } from '@atlaskit/editor-plugin-selection/selection-plugin';

import createUniversalPreset from '../../../presets/universal';

describe('universal preset Native Tabs host configuration', () => {
	afterEach(() => jest.restoreAllMocks());

	it.each([
		{
			name: 'no block controls configuration',
			blockControls: undefined,
			selectionNativeTabs: undefined,
			expectedNativeTabs: false,
		},
		{
			name: 'selection opts in without block controls',
			blockControls: undefined,
			selectionNativeTabs: true,
			expectedNativeTabs: false,
		},
		{
			name: 'block controls enabled is omitted',
			blockControls: { nativeTabs: true },
			selectionNativeTabs: true,
			expectedNativeTabs: false,
		},
		{
			name: 'block controls is explicitly disabled',
			blockControls: { enabled: false, nativeTabs: true },
			selectionNativeTabs: true,
			expectedNativeTabs: false,
		},
		{
			name: 'enabled block controls defaults to legacy behavior',
			blockControls: { enabled: true },
			selectionNativeTabs: true,
			expectedNativeTabs: false,
		},
		{
			name: 'block controls opts out despite selection opting in',
			blockControls: { enabled: true, nativeTabs: false },
			selectionNativeTabs: true,
			expectedNativeTabs: false,
		},
		{
			name: 'block controls opts in despite selection opting out',
			blockControls: { enabled: true, nativeTabs: true },
			selectionNativeTabs: false,
			expectedNativeTabs: true,
		},
		{
			name: 'block controls opts in with default selection options',
			blockControls: { enabled: true, nativeTabs: true },
			selectionNativeTabs: undefined,
			expectedNativeTabs: true,
		},
		{
			name: 'block controls opts out with default selection options',
			blockControls: { enabled: true, nativeTabs: false },
			selectionNativeTabs: undefined,
			expectedNativeTabs: false,
		},
	])('$name', ({ blockControls, selectionNativeTabs, expectedNativeTabs }) => {
		const add = jest.spyOn(EditorPresetBuilder.prototype, 'add');
		const maybeAdd = jest.spyOn(EditorPresetBuilder.prototype, 'maybeAdd');
		const preset = createUniversalPreset({
			appearance: 'full-page',
			props: { selection: { nativeTabs: selectionNativeTabs, useLongPressSelection: true } },
			featureFlags: {},
			initialPluginConfiguration: { blockControlsPlugin: blockControls },
		});

		expect(preset.has(blockControlsPlugin)).toBe(blockControls?.enabled ?? false);
		expect(maybeAdd).toHaveBeenCalledWith(
			[blockControlsPlugin, expect.objectContaining({ nativeTabs: expectedNativeTabs })],
			blockControls?.enabled ?? false,
		);
		expect(add).toHaveBeenCalledWith([
			selectionPlugin,
			expect.objectContaining({ nativeTabs: expectedNativeTabs, useLongPressSelection: true }),
		]);
	});
});
