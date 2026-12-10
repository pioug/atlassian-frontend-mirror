import { useState } from 'react';

import { useUniversalPreset as useCoreUniversalPreset } from '@atlaskit/editor-core/preset-universal/useUniversalPreset';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import useStandaloneUniversalPreset from '../legacy/presets/useUniversalPreset';

/**
 * Builds the universal preset from the legacy `Editor` props. The
 * `platform_editor_standalone_use_copy` gate chooses between the copy in this package and the
 * original in `@atlaskit/editor-core`; both are identical.
 * @param options the editor props and initial plugin configuration
 * @returns the universal preset
 */
export function useUniversalPreset(
	options: Parameters<typeof useStandaloneUniversalPreset>[0],
	// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Matches the original; the preset builder type is too complex to spell out for --isolatedDeclarations.
): any {
	// Read once per mounted consumer. Reading the gate on every render would call the other
	// implementation's hooks against this one's state if its value changed while mounted.
	const [useImplementation] = useState(() =>
		fg('platform_editor_standalone_use_copy')
			? useStandaloneUniversalPreset
			: useCoreUniversalPreset,
	);
	return useImplementation(options);
}
