import type { AttributeSchema, BorderColorTokenSchema } from '../../../src/types';
import type { BaseToken } from '../../palettes/palette';

const color: AttributeSchema<BorderColorTokenSchema<BaseToken>> = {
	color: {
		border: {
			'[default]': {
				attributes: {
					group: 'paint',
					state: 'active',
					introduced: '0.6.0',
					description:
						'Use to visually group or separate UI elements, such as flat cards or side panel dividers.',
				},
			},
			dropindicator: {
				'[default]': {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '20.10.0',
						description:
							'Use for the outline of an active, eligible drop target or a before/after insertion indicator. Geometry distinguishes an accepting area from relative insertion. Keep keyboard focus separate. Prefer maintained drag-and-drop indicators and preserve their component-owned treatments; reserved placeholder space alone does not require this feedback.',
					},
				},
				warning: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '20.10.0',
						description:
							'Use for a drop-target outline or insertion indicator communicating a blocked drop instruction. Keep rejection and the displayed operation consistent; do not pair with an accepting drop-target background. Preserve maintained indicator warning treatments and separate keyboard focus.',
					},
				},
			},
			bold: {
				attributes: {
					group: 'paint',
					state: 'active',
					introduced: '0.10.8',
					description: 'A neutral border option that passes min 3:1 contrast ratios.',
				},
			},
			inverse: {
				attributes: {
					group: 'paint',
					state: 'active',
					introduced: '0.6.0',
					description: 'Use for borders on bold backgrounds.',
				},
			},
			focused: {
				'[default]': {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '0.6.0',
						description:
							'Use for the focus ring or border of an element that currently has keyboard or input focus. Do not use to indicate selection or hover alone. When an element is both selected and focused, keep its selected treatment and add a separate focus indicator.',
					},
				},
				bold: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '20.16.0',
						description:
							'Use for the focus ring of an element on a lighter coloured fill (palette steps 100 to 500), where color.border.focused does not meet 3:1 contrast.',
					},
				},
				inverse: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '20.16.0',
						description:
							'Use for the focus ring of an element on a darker fill (palette steps 600 to 1000), such as color.background.brand.bold or color.background.neutral.bold, where color.border.focused does not meet 3:1 contrast.',
					},
				},
			},
			input: {
				'[default]': {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '0.6.0',
						description:
							'Use for borders of form UI elements, such as text fields, checkboxes, and radio buttons.',
					},
				},
				search: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '16.12.0',
						description: 'Use for the border of search inputs.',
					},
				},
			},
			disabled: {
				attributes: {
					group: 'paint',
					state: 'active',
					introduced: '0.6.0',
					description: 'Use for borders of elements in a disabled state.',
				},
			},
			brand: {
				attributes: {
					group: 'paint',
					state: 'active',
					introduced: '0.6.0',
					description:
						'Use for borders or visual indicators of elements that reinforce our brand, such as logos or primary buttons.',
				},
			},
			selected: {
				'[default]': {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '0.6.2',
						description:
							'Use for the border of a selected control or card, such as an active filter or an open dropdown trigger. Use color.border.selected.bold for a tab underline or navigation indicator. Use color.border.focused for keyboard focus.',
					},
				},
				bold: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '20.18.0',
						description:
							'Use for a strong indicator of the current location, such as the underline of an active tab or the leading edge of a selected navigation item. Keep keyboard focus separate with color.border.focused.',
					},
				},
			},
			danger: {
				'[default]': {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '0.6.0',
						description:
							'Use for borders communicating critical information, such as the borders on invalid text fields.',
					},
				},
				subtle: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '13.2.0',
						description:
							'Use for decorative danger borders that do not need to meet 3:1 contrast requirements.',
					},
				},
			},
			warning: {
				'[default]': {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '0.6.0',
						description: 'Use for borders communicating caution.',
					},
				},
				subtle: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '13.2.0',
						description:
							'Use for decorative warning borders that do not need to meet 3:1 contrast requirements.',
					},
				},
			},
			success: {
				'[default]': {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '0.6.0',
						description:
							'Use for borders communicating a favorable outcome, such as the borders on validated text fields.',
					},
				},
				subtle: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '13.2.0',
						description:
							'Use for decorative success borders that do not need to meet 3:1 contrast requirements.',
					},
				},
			},
			discovery: {
				'[default]': {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '0.6.0',
						description:
							'Use for borders communicating change or something new, such as the borders in onboarding spotlights.',
					},
				},
				subtle: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '13.2.0',
						description:
							'Use for decorative discovery borders that do not need to meet 3:1 contrast requirements.',
					},
				},
			},
			information: {
				'[default]': {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '0.6.0',
						description: 'Use for borders communicating information or something in-progress.',
					},
				},
				subtle: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '13.2.0',
						description:
							'Use for decorative information borders that do not need to meet 3:1 contrast requirements.',
					},
				},
			},
		},
	},
};

export default color;
