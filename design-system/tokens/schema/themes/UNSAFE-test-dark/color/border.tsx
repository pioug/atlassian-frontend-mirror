import type { BorderColorTokenSchema, ValueSchema } from '../../../../src/types';
import type { BaseToken } from '../../../palettes/palette';

const color: ValueSchema<BorderColorTokenSchema<BaseToken>> = {
	color: {
		border: {
			dropindicator: {
				'[default]': { value: 'Teal500' },
				warning: { value: 'Orange500' },
			},
			'[default]': {
				value: 'DarkNeutral300A',
			},
			bold: {
				value: 'DarkNeutral600',
			},
			inverse: {
				value: 'DarkNeutral0',
			},
			focused: {
				'[default]': {
					value: 'Teal300',
				},
				bold: {
					value: 'DarkNeutral1200',
				},
				inverse: {
					value: 'DarkNeutral100',
				},
			},
			input: {
				'[default]': {
					value: 'DarkNeutral600',
				},
				search: {
					value: 'DarkNeutral300A',
				},
			},
			disabled: {
				value: 'DarkNeutral200A',
			},
			brand: {
				value: 'Magenta400',
			},
			selected: {
				'[default]': { value: 'Purple400' },
				bold: { value: 'Purple400' },
			},
			danger: {
				'[default]': { value: 'Red500' },
				subtle: { value: 'Red800' },
			},
			warning: {
				'[default]': { value: 'Orange500' },
				subtle: { value: 'Orange800' },
			},
			success: {
				'[default]': { value: 'Lime500' },
				subtle: { value: 'Lime800' },
			},
			discovery: {
				'[default]': { value: 'Purple500' },
				subtle: { value: 'Purple800' },
			},
			information: {
				'[default]': { value: 'Blue500' },
				subtle: { value: 'Blue800' },
			},
		},
	},
};

export default color;
