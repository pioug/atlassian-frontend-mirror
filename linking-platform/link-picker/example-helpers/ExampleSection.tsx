/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type { ReactElement, ReactNode } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	section: {
		paddingBottom: token('space.250'),
	},
});

export function ExampleSection({ children }: { children: ReactNode }): ReactElement {
	return <div css={styles.section}>{children}</div>;
}
