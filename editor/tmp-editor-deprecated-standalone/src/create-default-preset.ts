import { createDefaultPreset as createCoreDefaultPreset } from '@atlaskit/editor-core/preset-default';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { DefaultPresetPluginOptions } from './legacy/presets/default';
import { createDefaultPreset as createStandaloneDefaultPreset } from './legacy/presets/default';
import type { DefaultPresetBuilder } from './legacy/presets/default-preset-type';

/**
 * Creates the default preset. The `platform_editor_standalone_use_copy` gate chooses between the
 * copy in this package and the original in `@atlaskit/editor-core`; both are identical.
 * @param options default preset plugin options
 * @returns the default preset
 */
export function createDefaultPreset(options: DefaultPresetPluginOptions): DefaultPresetBuilder {
	return fg('platform_editor_standalone_use_copy')
		? createStandaloneDefaultPreset(options)
		: createCoreDefaultPreset(options);
}
