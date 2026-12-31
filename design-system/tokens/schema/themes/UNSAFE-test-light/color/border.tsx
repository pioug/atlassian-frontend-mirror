import type { BorderColorTokenSchema, ValueSchema } from '../../../../src/types';
import type { BaseToken } from '../../../palettes/palette';

const color: ValueSchema<BorderColorTokenSchema<BaseToken>> = {
	color: {
		border: {
			dropindicator: {
				'[default]': { value: 'Teal600' },
				warning: { value: 'Orange600' },
			},
			'[default]': {
				value: 'Neutral300A',
			},
			bold: {
				value: 'Neutral600',
			},
			inverse: {
				value: 'Neutral0',
			},
			focused: {
				'[default]': {
					value: 'Teal500',
				},
				bold: {
					value: 'Neutral1000',
				},
				inverse: {
					value: 'Neutral0',
				},
			},
			input: {
				'[default]': {
					value: 'Neutral500',
				},
				search: {
					value: 'Neutral300A',
				},
			},
			disabled: {
				value: 'Neutral200A',
			},
			brand: {
				value: 'Magenta700',
			},
			selected: {
				'[default]': { value: 'Teal700' },
				bold: { value: 'Teal700' },
			},
			danger: {
				'[default]': { value: 'Red600' },
				subtle: { value: 'Red300' },
			},
			warning: {
				'[default]': { value: 'Orange600' },
				subtle: { value: 'Orange300' },
			},
			success: {
				'[default]': { value: 'Lime600' },
				subtle: { value: 'Lime300' },
			},
			discovery: {
				'[default]': { value: 'Purple600' },
				subtle: { value: 'Purple300' },
			},
			information: {
				'[default]': { value: 'Blue600' },
				subtle: { value: 'Blue300' },
			},
		},
	},
};

export default color;
