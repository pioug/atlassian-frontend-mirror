/* eslint-disable @atlaskit/editor/no-re-export */
import { createUniversalPresetInternal as createCoreUniversalPreset } from '@atlaskit/editor-core/preset-universal/universal';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import createStandaloneUniversalPreset from '../legacy/presets/universal';

export type { InitialPluginConfiguration } from '../legacy/presets/universal';

/**
 * Creates the universal preset. The `platform_editor_standalone_use_copy` gate chooses between the
 * copy in this package and the original in `@atlaskit/editor-core`; both are identical.
 * @param options universal preset options
 * @returns the universal preset
 */
export function createUniversalPresetInternal(
	options: Parameters<typeof createStandaloneUniversalPreset>[0],
	// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Matches the original; the preset builder type is too complex to spell out for --isolatedDeclarations.
): any {
	return fg('platform_editor_standalone_use_copy')
		? createStandaloneUniversalPreset(options)
		: createCoreUniversalPreset(options);
}
