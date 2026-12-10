/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@compiled/react';

import Select from '@atlaskit/react-select/state-manager';
import type { StylesConfig } from '@atlaskit/react-select/styles';

interface CityOption {
	readonly label: string;
	readonly value: string;
}

const options: CityOption[] = [
	{ label: 'Adelaide', value: 'adelaide' },
	{
		label: 'Kangaroo Island, South Australia, a very long way from Adelaide by ferry',
		value: 'kangaroo-island',
	},
];

/**
 * Consumer `styles.menu` widths. The test reads the case from `data-menu-width`.
 */
export const menuWidthCases: Record<string, Record<string, string | number> | null> = {
	none: null,
	'min-width-below-control': { minWidth: 200 },
	'max-width': { maxWidth: 200 },
	'width-px': { width: 200 },
	'width-100': { width: '100%' },
	'width-auto': { width: 'auto', minWidth: '100%' },
	'max-content': { width: 'max-content', minWidth: '100%' },
	'min-width-above-control': { minWidth: 450 },
};

const styles = cssMap({
	row: { display: 'flex', blockSize: '60px' },
	rowAtEnd: { justifyContent: 'flex-end' },
	field: { inlineSize: '300px', marginInlineStart: '16px' },
	fieldAtEnd: { inlineSize: '120px', marginInlineStart: 0 },
});

/**
 * Open Selects with consumer `styles.menu` widths, one per row. With
 * `?atViewportEdge=true` each Select sits at the inline end of the viewport.
 */
export default function TestingTopLayerMenuWidthExample(): React.JSX.Element {
	const isAtViewportEdge =
		typeof window !== 'undefined' &&
		new URLSearchParams(window.location.search).get('atViewportEdge') === 'true';
	return (
		<div>
			{Object.entries(menuWidthCases).map(([name, menu]) => {
				const selectStyles: StylesConfig<CityOption, false> | undefined = menu
					? { menu: (base) => ({ ...base, ...menu }) }
					: undefined;
				return (
					<div key={name} css={[styles.row, isAtViewportEdge && styles.rowAtEnd]}>
						<div data-menu-width={name} css={[styles.field, isAtViewportEdge && styles.fieldAtEnd]}>
							<Select<CityOption, false>
								inputId={`menu-width-${name}`}
								aria-label={`Menu width ${name}`}
								options={options}
								menuIsOpen
								// eslint-disable-next-line @atlaskit/design-system/no-unsafe-style-overrides
								styles={selectStyles}
							/>
						</div>
					</div>
				);
			})}
		</div>
	);
}
