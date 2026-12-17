import type { BackgroundColorTokenSchema, ValueSchema } from '../../../../src/types';
import type { BaseToken } from '../../../palettes/palette';

const color: ValueSchema<BackgroundColorTokenSchema<BaseToken>> = {
	color: {
		blanket: {
			// @ts-ignore temporary value (DarkNeutral-100 60% opacity)
			'[default]': { value: '#10121499' },
			// @ts-ignore temporary value (Blue600 8% opacity)
			selected: { value: '#1D7AFC14' },
			// @ts-ignore temporary value (Red600 8% opacity)
			danger: { value: '#E3493514' },
		},
		rovo: {
			background: {
				brand: {
					bold: {
						'[default]': { value: 'DarkNeutral1200' },
						hovered: { value: 'DarkNeutral1100' },
						pressed: { value: 'DarkNeutral1000' },
					},
				},
			},
			border: {
				blue: { value: 'Blue600' },
				lime: { value: 'Lime500' },
				purple: { value: 'Purple500' },
				saffron: { value: 'Orange400' },
			},
			icon: {
				blue: { value: 'Blue600' },
				lime: { value: 'Lime500' },
				purple: { value: 'Purple500' },
				saffron: { value: 'Orange400' },
			},
		},
		background: {
			droptarget: {
				'[default]': { value: 'Blue1000' },
				hovered: { value: 'Blue900' },
			},
			draghandle: {
				'[default]': { value: 'Blue400' },
				hovered: { value: 'Blue300' },
				pressed: { value: 'Blue200' },
			},
			disabled: { value: 'DarkNeutral300A' },
			inverse: {
				subtle: {
					// @ts-ignore temporary value (#FFFFFF 16% opacity)
					'[default]': { value: '#FFFFFF29' },
					// @ts-ignore temporary value (#FFFFFF 24% opacity)
					hovered: { value: '#FFFFFF3D' },
					// @ts-ignore temporary value (#FFFFFF 32% opacity)
					pressed: { value: '#FFFFFF52' },
				},
			},
			input: {
				'[default]': { value: 'DarkNeutral200' },
				hovered: { value: 'DarkNeutral250' },
				pressed: { value: 'DarkNeutral200' },
			},
			neutral: {
				'[default]': {
					'[default]': { value: 'DarkNeutral200A' },
					hovered: { value: 'DarkNeutral300A' },
					pressed: { value: 'DarkNeutral400A' },
				},
				subtle: {
					// @ts-ignore temporary value
					'[default]': { value: 'transparent' },
					hovered: { value: 'DarkNeutral200A' },
					pressed: { value: 'DarkNeutral300A' },
				},
				bold: {
					'[default]': { value: 'DarkNeutral1000' },
					hovered: { value: 'DarkNeutral900' },
					pressed: { value: 'DarkNeutral800' },
				},
			},
			brand: {
				subtlest: {
					'[default]': { value: 'Blue1000' },
					hovered: { value: 'Blue900' },
					pressed: { value: 'Blue850' },
				},
				bold: {
					'[default]': { value: 'Blue400' },
					hovered: { value: 'Blue300' },
					pressed: { value: 'Blue250' },
				},
				boldest: {
					'[default]': { value: 'Blue100' },
					hovered: { value: 'Blue200' },
					pressed: { value: 'Blue250' },
				},
			},
			selected: {
				'[default]': {
					'[default]': { value: 'Blue1000' },
					hovered: { value: 'Blue900' },
					pressed: { value: 'Blue800' },
				},
				bold: {
					'[default]': { value: 'Blue400' },
					hovered: { value: 'Blue300' },
					pressed: { value: 'Blue200' },
				},
			},
			danger: {
				'[default]': {
					'[default]': { value: 'Red1000' },
					hovered: { value: 'Red900' },
					pressed: { value: 'Red850' },
				},
				bold: {
					'[default]': { value: 'Red400' },
					hovered: { value: 'Red300' },
					pressed: { value: 'Red250' },
				},
				subtler: {
					'[default]': { value: 'Red900' },
					hovered: { value: 'Red850' },
					pressed: { value: 'Red800' },
				},
				subtle: {
					'[default]': { value: 'Red800' },
				},
			},
			warning: {
				'[default]': {
					'[default]': { value: 'Orange1000' },
					hovered: { value: 'Orange900' },
					pressed: { value: 'Orange850' },
				},
				bold: {
					'[default]': { value: 'Orange300' },
					hovered: { value: 'Orange400' },
					pressed: { value: 'Orange500' },
				},
				subtler: {
					'[default]': { value: 'Orange900' },
					hovered: { value: 'Orange850' },
					pressed: { value: 'Orange800' },
				},
				subtle: {
					'[default]': { value: 'Orange800' },
				},
			},
			success: {
				'[default]': {
					'[default]': { value: 'Lime1000' },
					hovered: { value: 'Lime900' },
					pressed: { value: 'Lime850' },
				},
				bold: {
					'[default]': { value: 'Lime400' },
					hovered: { value: 'Lime300' },
					pressed: { value: 'Lime250' },
				},
				subtler: {
					'[default]': { value: 'Lime900' },
					hovered: { value: 'Lime850' },
					pressed: { value: 'Lime800' },
				},
				subtle: {
					'[default]': { value: 'Lime800' },
				},
			},
			discovery: {
				'[default]': {
					'[default]': { value: 'Purple1000' },
					hovered: { value: 'Purple900' },
					pressed: { value: 'Purple850' },
				},
				bold: {
					'[default]': { value: 'Purple400' },
					hovered: { value: 'Purple300' },
					pressed: { value: 'Purple250' },
				},
				subtler: {
					'[default]': { value: 'Purple900' },
					hovered: { value: 'Purple850' },
					pressed: { value: 'Purple800' },
				},
				subtle: {
					'[default]': { value: 'Purple800' },
				},
			},
			information: {
				'[default]': {
					'[default]': { value: 'Blue1000' },
					hovered: { value: 'Blue900' },
					pressed: { value: 'Blue850' },
				},
				bold: {
					'[default]': { value: 'Blue400' },
					hovered: { value: 'Blue300' },
					pressed: { value: 'Blue250' },
				},
				subtler: {
					'[default]': { value: 'Blue900' },
					hovered: { value: 'Blue850' },
					pressed: { value: 'Blue800' },
				},
				subtle: {
					'[default]': { value: 'Blue800' },
				},
			},
		},
	},
};

export default color;
