import React from 'react';

import { fg } from '@atlaskit/platform-feature-flags/fg';

// The Assets datasource also supports React 16 and 17. Its tooltip popup requires React 18.
export const isAssetsAttributeTooltipEnabled = (): boolean =>
	typeof React.useId === 'function' && fg('astral_assets_macro_attribute_tooltips');
