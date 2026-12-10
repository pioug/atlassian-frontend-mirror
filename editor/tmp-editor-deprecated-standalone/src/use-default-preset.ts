import { useDefaultPreset as useCoreDefaultPreset } from '@atlaskit/editor-core/preset-default';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { DefaultPresetPluginOptions } from './legacy/presets/default';
import { useDefaultPreset as useStandaloneDefaultPreset } from './legacy/presets/default';
import type { DefaultPresetBuilder } from './legacy/presets/default-preset-type';

/**
 * Hook form of `createDefaultPreset`. The `platform_editor_standalone_use_copy` gate chooses
 * between the copy in this package and the original in `@atlaskit/editor-core`; both are identical.
 * @param props default preset plugin options
 * @returns the default preset, wrapped in an array
 */
export function useDefaultPreset(props: DefaultPresetPluginOptions): DefaultPresetBuilder[] {
	const useImplementation = fg('platform_editor_standalone_use_copy')
		? useStandaloneDefaultPreset
		: useCoreDefaultPreset;
	return useImplementation(props);
}
