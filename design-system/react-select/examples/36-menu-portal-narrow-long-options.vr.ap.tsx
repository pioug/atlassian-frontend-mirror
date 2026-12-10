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
	{ label: 'Adelaide, South Australia', value: 'adelaide' },
	{ label: 'Brisbane, Queensland', value: 'brisbane' },
	{ label: 'Hobart, Tasmania', value: 'hobart' },
];

const styles = cssMap({
	field: {
		paddingBlockStart: token('space.200'),
		paddingInlineStart: token('space.200'),
		width: '120px',
	},
});

/**
 * A Select narrower than its option labels. The menu keeps the control's width.
 */
export default function MenuPortalNarrowLongOptionsExample(): React.JSX.Element {
	return (
		<div css={styles.field}>
			<Label htmlFor="menu-portal-narrow-long-options-example">City</Label>
			<Select inputId="menu-portal-narrow-long-options-example" options={options} />
		</div>
	);
}
