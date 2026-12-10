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

// Consumer `styles.menu` widths. Each one resolves against the control's width,
// except `max-content`, which sizes the menu to its options.
const cases: { id: string; label: string; menu: Record<string, string | number> }[] = [
	{ id: 'width-100', label: 'Menu width 100%', menu: { width: '100%' } },
	{ id: 'min-width-below', label: 'Menu min width below the control', menu: { minWidth: 120 } },
	{ id: 'max-width', label: 'Menu max width', menu: { maxWidth: 160 } },
	{ id: 'min-width-above', label: 'Menu min width above the control', menu: { minWidth: 360 } },
	{
		id: 'max-content',
		label: 'Menu width max-content',
		menu: { width: 'max-content', minWidth: '100%' },
	},
];

const styles = cssMap({
	grid: {
		display: 'grid',
		gridTemplateColumns: 'repeat(2, 600px)',
		gridAutoRows: '200px',
		columnGap: token('space.400'),
		paddingBlockStart: token('space.200'),
		paddingInlineStart: token('space.200'),
	},
	field: { width: '240px' },
});

/**
 * Open Select menus with consumer `styles.menu` widths.
 */
export default function ConsumerMenuWidthsExample(): React.JSX.Element {
	return (
		<div css={styles.grid}>
			{cases.map(({ id, label, menu }) => {
				const selectStyles: StylesConfig<CityOption, false> = {
					menu: (base) => ({ ...base, ...menu }),
				};
				return (
					<div key={id} css={styles.field}>
						<Label htmlFor={`consumer-menu-width-${id}`}>{label}</Label>
						<Select<CityOption>
							inputId={`consumer-menu-width-${id}`}
							options={options}
							menuIsOpen
							// eslint-disable-next-line @atlaskit/design-system/no-unsafe-style-overrides
							styles={selectStyles}
						/>
					</div>
				);
			})}
		</div>
	);
}
