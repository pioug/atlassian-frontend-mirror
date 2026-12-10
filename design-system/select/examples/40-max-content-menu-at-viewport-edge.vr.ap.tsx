/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@compiled/react';

import { Label } from '@atlaskit/form/label/default';
import Select from '@atlaskit/select/default';
import type { StylesConfig } from '@atlaskit/select/types';
import { token } from '@atlaskit/tokens';

interface CityOption {
	readonly label: string;
	readonly value: string;
}

const options: CityOption[] = [
	{ label: 'Adelaide', value: 'adelaide' },
	{ label: 'Kangaroo Island, South Australia, a long way from Adelaide', value: 'kangaroo-island' },
];

const selectStyles: StylesConfig<CityOption, false> = {
	menu: (base) => ({ ...base, width: 'max-content', minWidth: '100%' }),
};

const styles = cssMap({
	row: {
		display: 'flex',
		justifyContent: 'flex-end',
		paddingBlockStart: token('space.200'),
	},
	field: { width: '160px' },
});

/**
 * A Select at the right edge of the viewport whose menu sizes to its options
 * (`width: 'max-content'`). The menu stays on screen.
 */
export default function MaxContentMenuAtViewportEdgeExample(): React.JSX.Element {
	return (
		<div css={styles.row}>
			<div css={styles.field}>
				<Label htmlFor="max-content-menu-at-viewport-edge">City</Label>
				<Select<CityOption>
					inputId="max-content-menu-at-viewport-edge"
					options={options}
					menuIsOpen
					// eslint-disable-next-line @atlaskit/design-system/no-unsafe-style-overrides
					styles={selectStyles}
				/>
			</div>
		</div>
	);
}
