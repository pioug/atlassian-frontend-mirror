import type React from 'react';

import type CoreEditor from '@atlaskit/editor-core/editor';
import type * as coreEditorTypes from '@atlaskit/editor-core/editor';
import type {
	createDefaultPreset as coreCreateDefaultPreset,
	useDefaultPreset as coreUseDefaultPreset,
} from '@atlaskit/editor-core/preset-default';
import type * as corePresetUniversal from '@atlaskit/editor-core/preset-universal';
import type { createUniversalPresetInternal as coreCreateUniversalPresetInternal } from '@atlaskit/editor-core/preset-universal/universal';
import type { useUniversalPreset as coreUseUniversalPreset } from '@atlaskit/editor-core/preset-universal/useUniversalPreset';

import type Editor from '../../entry-points/editor';
import type * as editorTypes from '../../entry-points/editor';
import type { createDefaultPreset, useDefaultPreset } from '../../entry-points/preset-default';
import type * as presetUniversal from '../../entry-points/preset-universal';
import type { createUniversalPresetInternal } from '../../entry-points/preset-universal-universal';
import type { useUniversalPreset } from '../../entry-points/preset-universal-useUniversalPreset';

// These assertions are checked by the typechecker (`afm ts check`), not at run time. Each one fails
// to compile if a type exported by this package and its editor-core counterpart stop being
// assignable to each other in both directions.
type MutuallyAssignable<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
const assertType = <T extends true>(): T | undefined => undefined;

assertType<
	MutuallyAssignable<React.ComponentProps<typeof Editor>, React.ComponentProps<typeof CoreEditor>>
>();
assertType<MutuallyAssignable<typeof Editor.defaultProps, typeof CoreEditor.defaultProps>>();
assertType<MutuallyAssignable<editorTypes.EditorProps, coreEditorTypes.EditorProps>>();
assertType<MutuallyAssignable<editorTypes.EditorInstance, coreEditorTypes.EditorInstance>>();
assertType<MutuallyAssignable<editorTypes.ExtensionConfig, coreEditorTypes.ExtensionConfig>>();

assertType<MutuallyAssignable<typeof createDefaultPreset, typeof coreCreateDefaultPreset>>();
assertType<MutuallyAssignable<typeof useDefaultPreset, typeof coreUseDefaultPreset>>();
assertType<
	MutuallyAssignable<
		Parameters<typeof createUniversalPresetInternal>,
		Parameters<typeof coreCreateUniversalPresetInternal>
	>
>();
assertType<
	MutuallyAssignable<
		Parameters<typeof useUniversalPreset>,
		Parameters<typeof coreUseUniversalPreset>
	>
>();
assertType<
	MutuallyAssignable<
		presetUniversal.InitialPluginConfiguration,
		corePresetUniversal.InitialPluginConfiguration
	>
>();

describe('type parity with editor-core', () => {
	it('is checked at compile time', () => {
		expect(assertType<true>()).toBeUndefined();
	});
});
