import { renderHook } from '@testing-library/react';

import { getDefaultPresetOptionsFromEditorProps } from '@atlaskit/editor-core/create-plugins-list';
import * as coreEditor from '@atlaskit/editor-core/editor';
import type { EditorProps } from '@atlaskit/editor-core/editor';
import { createFeatureFlagsFromProps } from '@atlaskit/editor-core/feature-flags-from-props';
import * as corePresetDefault from '@atlaskit/editor-core/preset-default';
import * as corePresetUniversal from '@atlaskit/editor-core/preset-universal';
import * as coreUniversal from '@atlaskit/editor-core/preset-universal/universal';
import * as coreUseUniversalPreset from '@atlaskit/editor-core/preset-universal/useUniversalPreset';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import * as standaloneEditor from '../../entry-points/editor';
import * as standalonePresetDefault from '../../entry-points/preset-default';
import * as standalonePresetUniversal from '../../entry-points/preset-universal';
import * as standaloneUniversal from '../../entry-points/preset-universal-universal';
import * as standaloneUseUniversalPreset from '../../entry-points/preset-universal-useUniversalPreset';
import { createDefaultPreset as createCopyDefaultPreset } from '../../legacy/presets/default';
import createCopyUniversalPreset from '../../legacy/presets/universal';
import useCopyUniversalPreset from '../../legacy/presets/useUniversalPreset';
import { describePreset, pluginNames } from './_preset-snapshot';

const GATE = 'platform_editor_standalone_use_copy';

const exportNames = (module: object) => Object.keys(module).sort();

describe('entry points export the same names as editor-core', () => {
	it.each([
		['editor', standaloneEditor, coreEditor],
		['preset-default', standalonePresetDefault, corePresetDefault],
		['preset-universal', standalonePresetUniversal, corePresetUniversal],
		['preset-universal/universal', standaloneUniversal, coreUniversal],
		['preset-universal/useUniversalPreset', standaloneUseUniversalPreset, coreUseUniversalPreset],
	])('%s', (_entryPoint, standalone, core) => {
		expect(exportNames(standalone)).toEqual(exportNames(core));
		expect(exportNames(core).length).toBeGreaterThan(0);
	});
});

const defaultPresetOptions: Array<[string, Parameters<typeof createCopyDefaultPreset>[0]]> = [
	['no options', {}],
	['full-page', { appearance: 'full-page' }],
	['comment', { appearance: 'comment' }],
	['chromeless', { appearance: 'chromeless' }],
	[
		'plugin options',
		{
			appearance: 'full-page',
			paste: { sanitizePrivateContent: true },
			placeholder: { placeholder: 'Type something' },
			blockType: { lastNodeMustBeParagraph: true },
			allowUndoRedoButtons: true,
			allowAnalyticsGASV3: true,
			performanceTracking: {},
		},
	],
];

describe('default preset: the copy builds the same preset as the editor-core original', () => {
	it.each(defaultPresetOptions)('%s', (_name, options) => {
		const original = corePresetDefault.createDefaultPreset(options);
		const copy = createCopyDefaultPreset(options);

		expect(describePreset(copy)).toStrictEqual(describePreset(original));
		expect(pluginNames(copy)).toEqual(pluginNames(original));
		expect(pluginNames(original).length).toBeGreaterThan(10);
	});
});

// The presets only pass providers through to plugin configuration, so one that never resolves is
// enough to compare what each side passes.
const pendingProvider = <T>(): Promise<T> => new Promise<T>(() => {});

// Each entry is a set of legacy Editor props; together they turn on every optional plugin the
// universal preset can add, across the appearances.
const editorProps: Array<[string, EditorProps]> = [
	['no props', {}],
	['full-page', { appearance: 'full-page' }],
	['full-width', { appearance: 'full-width' }],
	['comment', { appearance: 'comment' }],
	['chromeless', { appearance: 'chromeless' }],
	[
		'full-page with every feature prop on',
		{
			appearance: 'full-page',
			allowTables: { advanced: true },
			allowPanel: true,
			allowDate: true,
			allowStatus: true,
			allowExpand: true,
			allowLayouts: true,
			allowRule: true,
			allowTextColor: true,
			allowTextAlignment: true,
			allowIndentation: true,
			allowBreakout: true,
			allowBorderMark: true,
			allowFragmentMark: true,
			allowFindReplace: true,
			allowHelpDialog: true,
			allowExtension: true,
			allowTemplatePlaceholders: true,
			allowUndoRedoButtons: true,
			allowNestedTasks: true,
			allowConfluenceInlineComment: true,
			saveOnEnter: true,
			shouldFocus: true,
			placeholder: 'Type something',
			maxContentSize: 100,
			elementBrowser: { showModal: true, replacePlusMenu: true },
			quickInsert: true,
			textFormatting: { disableUnderline: true },
			codeBlock: { allowCopyToClipboard: true },
			media: { allowMediaSingle: true, allowCaptions: true, allowResizing: true },
			feedbackInfo: { product: 'test', packageName: 'test', packageVersion: '1.0.0' },
			linking: { smartLinks: { allowBlockCards: true, allowEmbeds: true } },
		},
	],
	[
		'comment with feature props on',
		{
			appearance: 'comment',
			allowTables: true,
			allowPanel: true,
			allowRule: true,
			allowTextColor: true,
			allowHelpDialog: true,
			quickInsert: { disableDefaultItems: true },
			media: { allowMediaSingle: true },
			saveOnEnter: true,
		},
	],
	[
		'full-page with providers',
		{
			appearance: 'full-page',
			activityProvider: pendingProvider(),
			autoformattingProvider: pendingProvider(),
			collabEditProvider: pendingProvider(),
			contextIdentifierProvider: pendingProvider(),
			emojiProvider: pendingProvider(),
			legacyImageUploadProvider: pendingProvider(),
			macroProvider: pendingProvider(),
			mentionProvider: pendingProvider(),
			searchProvider: pendingProvider(),
			taskDecisionProvider: pendingProvider(),
		},
	],
	[
		'feature props explicitly off',
		{
			appearance: 'full-page',
			allowTables: false,
			allowPanel: false,
			allowDate: false,
			allowHelpDialog: false,
			quickInsert: false,
			allowBlockType: { exclude: ['codeBlock'] },
		},
	],
];

describe('universal preset: the copy builds the same preset as the editor-core original', () => {
	it.each(editorProps)('from Editor props: %s', (_name, props) => {
		const original = renderHook(() => coreUseUniversalPreset.useUniversalPreset({ props }));
		const copy = renderHook(() => useCopyUniversalPreset({ props }));

		expect(describePreset(copy.result.current)).toStrictEqual(
			describePreset(original.result.current),
		);
		expect(pluginNames(copy.result.current)).toEqual(pluginNames(original.result.current));
		expect(pluginNames(original.result.current).length).toBeGreaterThan(20);
	});

	it.each(editorProps)('from universal preset options: %s', (_name, props) => {
		const options = universalOptionsFromProps(props);

		expect(describePreset(createCopyUniversalPreset(options))).toStrictEqual(
			describePreset(coreUniversal.createUniversalPresetInternal(options)),
		);
	});

	it('applies the initial plugin configuration the same way', () => {
		const options = {
			...universalOptionsFromProps({ appearance: 'full-page', allowTables: true }),
			initialPluginConfiguration: {
				emojiPlugin: { disableAutoformat: true },
				quickInsertPlugin: { blockControlButtonEnabled: false },
			},
		};

		expect(describePreset(createCopyUniversalPreset(options))).toStrictEqual(
			describePreset(coreUniversal.createUniversalPresetInternal(options)),
		);
	});

	it('handles a change of appearance the same way', () => {
		const options = {
			...universalOptionsFromProps({ appearance: 'full-page', allowTables: true }),
			prevAppearance: 'full-width' as const,
		};

		expect(describePreset(createCopyUniversalPreset(options))).toStrictEqual(
			describePreset(coreUniversal.createUniversalPresetInternal(options)),
		);
	});
});

describe.each([
	{ gate: 'off', setGate: () => failGate(GATE) },
	{ gate: 'on', setGate: () => passGate(GATE) },
])('entry points with the gate $gate', ({ setGate }) => {
	beforeEach(() => {
		setGate();
	});

	it('createDefaultPreset builds the same preset as editor-core', () => {
		const options = { appearance: 'full-page' as const };

		expect(describePreset(standalonePresetDefault.createDefaultPreset(options))).toStrictEqual(
			describePreset(corePresetDefault.createDefaultPreset(options)),
		);
	});

	it('createUniversalPresetInternal builds the same preset as editor-core', () => {
		const options = universalOptionsFromProps({
			appearance: 'full-page',
			allowTables: true,
			allowPanel: true,
		});

		expect(
			describePreset(standaloneUniversal.createUniversalPresetInternal(options)),
		).toStrictEqual(describePreset(coreUniversal.createUniversalPresetInternal(options)));
	});
});

// The options the legacy Editor derives from its props before building the universal preset.
function universalOptionsFromProps(
	props: EditorProps,
): Parameters<typeof coreUniversal.createUniversalPresetInternal>[0] {
	return {
		appearance: props.appearance,
		props: getDefaultPresetOptionsFromEditorProps(props),
		featureFlags: createFeatureFlagsFromProps(props.featureFlags),
	};
}
