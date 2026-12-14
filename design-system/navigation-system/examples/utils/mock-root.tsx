/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { type ReactNode } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';

const mockRootStyles = cssMap({
	root: {
		display: 'grid',
		gridTemplateAreas: '"top-bar"',
		height: '48px',
	},
});

/**
 * A mock root allows us to show multiple top bars on the same example.
 *
 * It also avoids examples occupying the full screen height.
 */
export function MockRoot({ children }: { children: ReactNode }): React.JSX.Element {
	return <Box xcss={mockRootStyles.root}>{children}</Box>;
}
