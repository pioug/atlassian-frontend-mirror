/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { Label } from '@atlaskit/form/label/default';
import Select from '@atlaskit/react-select/state-manager';
import { token } from '@atlaskit/tokens';

const options = [
	{ label: 'Adelaide', value: 'adelaide' },
	{ label: 'Brisbane', value: 'brisbane' },
	{ label: 'Hobart', value: 'hobart' },
];

const styles = cssMap({
	row: {
		display: 'flex',
		justifyContent: 'flex-end',
		paddingBlockStart: token('space.200'),
	},
	field: { width: '120px' },
});

// A consumer `styles.menu` width, wider than the control.
const selectStyles = { menu: (base: object) => ({ ...base, width: '260px' }) };

/**
 * A Select at the right edge of the viewport, with a menu wider than the
 * control. The menu stays on screen.
 */
export default function MenuPortalWideMenuAtViewportEdgeExample(): React.JSX.Element {
	return (
		<div css={styles.row}>
			<div css={styles.field}>
				<Label htmlFor="menu-portal-wide-menu-at-viewport-edge-example">City</Label>
				<Select
					inputId="menu-portal-wide-menu-at-viewport-edge-example"
					options={options}
					styles={selectStyles}
				/>
			</div>
		</div>
	);
}
