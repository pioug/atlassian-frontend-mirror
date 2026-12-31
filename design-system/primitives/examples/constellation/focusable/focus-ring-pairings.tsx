/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import type { JSX } from 'react';

import Code from '@atlaskit/code/code';
import { cssMap, jsx } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';
import darkTheme from '@atlaskit/tokens/atlassian-dark';
import lightTheme from '@atlaskit/tokens/atlassian-light';
import VisuallyHidden from '@atlaskit/visually-hidden/visually-hidden';

type Ring = 'default' | 'bold' | 'inverse';

const ringTokens: Record<Ring, string> = {
	default: 'color.border.focused',
	bold: 'color.border.focused.bold',
	inverse: 'color.border.focused.inverse',
};

const accentHues = [
	'blue',
	'red',
	'orange',
	'yellow',
	'green',
	'teal',
	'purple',
	'magenta',
	'lime',
	'gray',
];

const statuses = ['danger', 'warning', 'success', 'discovery', 'information'];

const backgrounds: Record<Ring | 'exception', string[]> = {
	default: [
		'elevation.surface',
		'elevation.surface.hovered',
		'elevation.surface.raised',
		'elevation.surface.raised.hovered',
		'elevation.surface.overlay',
		'elevation.surface.overlay.hovered',
		'elevation.surface.sunken',
		'color.background.input',
		'color.background.code.default',
		'color.background.brand.subtlest',
		'color.background.droptarget',
		'color.background.selected',
		...statuses.map((status) => `color.background.${status}`),
		...accentHues.map((hue) => `color.background.accent.${hue}.subtlest`),
	],
	bold: [
		'elevation.surface.pressed',
		'elevation.surface.raised.pressed',
		'elevation.surface.overlay.pressed',
		...statuses.flatMap((status) => [
			`color.background.${status}.subtler`,
			`color.background.${status}.subtle`,
		]),
		...accentHues.flatMap((hue) => [
			`color.background.accent.${hue}.subtler`,
			`color.background.accent.${hue}.subtle`,
		]),
	],
	inverse: [
		'color.background.brand.bold',
		'color.background.brand.boldest',
		'color.background.neutral.bold',
		'color.background.danger.bold',
		'color.background.discovery.bold',
		'color.background.information.bold',
		'color.background.success.bold',
		'color.background.selected.bold',
		'color.background.draghandle',
		...accentHues.map((hue) => `color.background.accent.${hue}.bolder`),
		'color.rovo.background.brand.bold',
	],
	exception: ['color.background.warning.bold'],
};

const toValueMap = (theme: typeof lightTheme) =>
	new Map(theme.map((entry) => [entry.cleanName, String(entry.value)]));

const lightValues = toValueMap(lightTheme);
const darkValues = toValueMap(darkTheme);

const styles = cssMap({
	table: {
		width: '100%',
		borderCollapse: 'collapse',
		marginBlockStart: token('space.200'),
		marginBlockEnd: token('space.300'),
	},
	headerCell: {
		paddingBlockStart: token('space.100'),
		paddingBlockEnd: token('space.100'),
		paddingInlineEnd: token('space.200'),
		borderBlockEndWidth: token('border.width'),
		borderBlockEndStyle: 'solid',
		borderBlockEndColor: token('color.border'),
		color: token('color.text.subtle'),
		font: token('font.heading.xxsmall'),
		textAlign: 'start',
	},
	swatchHeaderCell: {
		width: '9rem',
		textAlign: 'center',
	},
	cell: {
		paddingBlockStart: token('space.100'),
		paddingBlockEnd: token('space.100'),
		paddingInlineEnd: token('space.200'),
		verticalAlign: 'middle',
	},
	rowHeaderCell: {
		fontWeight: token('font.weight.regular'),
		textAlign: 'start',
	},
	swatchCell: {
		textAlign: 'center',
	},
	swatch: {
		display: 'inline-flex',
		boxSizing: 'border-box',
		width: '7.5rem',
		height: '3.75rem',
		alignItems: 'center',
		justifyContent: 'center',
		borderRadius: token('radius.large'),
	},
	ring: {
		boxSizing: 'border-box',
		width: '5rem',
		height: '2.25rem',
		borderWidth: token('border.width.focused'),
		borderStyle: 'solid',
		borderRadius: token('radius.medium'),
	},
});

const Swatch = ({
	background,
	ring,
	mode,
}: {
	background: string;
	ring: Ring;
	mode: 'light' | 'dark';
}) => {
	const values = mode === 'dark' ? darkValues : lightValues;
	return (
		<span>
			<span
				css={styles.swatch}
				aria-hidden="true"
				style={{ backgroundColor: values.get(background) }}
			>
				<span css={styles.ring} style={{ borderColor: values.get(ringTokens[ring]) }} />
			</span>
			<VisuallyHidden>{ringTokens[ring]}</VisuallyHidden>
		</span>
	);
};

/**
 * A table of the backgrounds each focus ring token pairs with, with a light and a dark mode
 * swatch for each pairing. The swatches use the theme values directly, so both modes show
 * whatever theme the page is in.
 */
export default function FocusRingPairings({ ring }: { ring: Ring | 'exception' }): JSX.Element {
	const lightRing: Ring = ring === 'exception' ? 'bold' : ring;
	const darkRing: Ring = ring === 'exception' ? 'inverse' : ring;

	return (
		<table css={styles.table}>
			<thead>
				<tr>
					<th css={styles.headerCell} scope="col">
						Background token
					</th>
					<th css={[styles.headerCell, styles.swatchHeaderCell]} scope="col">
						Light mode
					</th>
					<th css={[styles.headerCell, styles.swatchHeaderCell]} scope="col">
						Dark mode
					</th>
				</tr>
			</thead>
			<tbody>
				{backgrounds[ring].map((background) => (
					<tr key={background}>
						<th css={[styles.cell, styles.rowHeaderCell]} scope="row">
							<Code>{background}</Code>
						</th>
						<td css={[styles.cell, styles.swatchCell]}>
							<Swatch background={background} ring={lightRing} mode="light" />
						</td>
						<td css={[styles.cell, styles.swatchCell]}>
							<Swatch background={background} ring={darkRing} mode="dark" />
						</td>
					</tr>
				))}
			</tbody>
		</table>
	);
}
