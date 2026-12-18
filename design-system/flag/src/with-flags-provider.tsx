import React from 'react';

import { FlagsProvider } from './flags-provider';

export const withFlagsProvider: (fn: () => React.ReactNode) => React.JSX.Element = (
	fn: () => React.ReactNode,
): React.JSX.Element => <FlagsProvider>{fn()}</FlagsProvider>;
