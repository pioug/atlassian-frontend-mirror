import type { AttributeSchema, BackgroundColorTokenSchema } from '../../../src/types';
import type { BaseToken } from '../../palettes/palette';

const color: AttributeSchema<BackgroundColorTokenSchema<BaseToken>> = {
	color: {
		blanket: {
			'[default]': {
				attributes: {
					group: 'paint',
					state: 'active',
					introduced: '0.0.15',
					description: 'Use for the screen overlay that appears with modal dialogs',
				},
			},
			selected: {
				attributes: {
					group: 'paint',
					state: 'active',
					introduced: '0.6.0',
					description:
						'Use as a translucent blanket to communicate selection when changing the background of the selected content is not possible, such as selected Editor blocks. The content beneath remains visible. Do not use to indicate keyboard focus or hover alone.',
				},
			},
			danger: {
				attributes: {
					group: 'paint',
					state: 'active',
					introduced: '0.6.0',
					description:
						"Use as an overlay to communicate danger states when a simple background color change isn't possible, such as deletion of Editor block elements",
				},
			},
		},
		rovo: {
			background: {
				brand: {
					bold: {
						'[default]': {
							attributes: {
								group: 'paint',
								state: 'active',
								introduced: '8.2.0',
								description: 'Background color for Rovo brand emphasis.',
							},
						},
						hovered: {
							attributes: {
								group: 'paint',
								state: 'active',
								introduced: '8.2.0',
								description: 'Hovered state of color.rovo.background.brand.bold.',
							},
						},
						pressed: {
							attributes: {
								group: 'paint',
								state: 'active',
								introduced: '8.2.0',
								description: 'Pressed state of color.rovo.background.brand.bold.',
							},
						},
					},
				},
			},
			border: {
				blue: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '13.1.1',
						description: 'Use for Rovo blue borders.',
					},
				},
				lime: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '13.1.1',
						description: 'Use for Rovo lime borders.',
					},
				},
				purple: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '13.1.1',
						description: 'Use for Rovo purple borders.',
					},
				},
				saffron: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '13.1.1',
						description: 'Use for Rovo saffron borders.',
					},
				},
			},
			icon: {
				blue: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '13.1.1',
						description: 'Use for Rovo blue icons.',
					},
				},
				lime: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '13.1.1',
						description: 'Use for Rovo lime icons.',
					},
				},
				purple: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '13.1.1',
						description: 'Use for Rovo purple icons.',
					},
				},
				saffron: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '13.1.1',
						description: 'Use for Rovo saffron icons.',
					},
				},
			},
		},
		background: {
			droptarget: {
				'[default]': {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '20.10.0',
						description:
							'Use for the background of available drop destinations when the experience highlights eligible targets during a drag operation. Use color.background.droptarget.hovered for the current receiving destination. Ordinary pointer hover does not activate this state. Keep persistent selection, keyboard focus, and reserved placeholder space separate; preserve maintained insertion, combine, and nested-group treatments.',
					},
				},
				hovered: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '20.13.0',
						description:
							'Use for the background of the current drop destination during a drag operation. Apply while the dragged item is over the target. Ordinary pointer hover does not activate this state. For keyboard dragging, apply equivalent feedback to the current destination and keep keyboard focus identifiable independently. Do not apply to ineligible destinations.',
					},
				},
			},
			draghandle: {
				'[default]': {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '20.10.0',
						description:
							'Use for the resting background of a filled drag or resize handle. Pair a filled grip with color.icon.inverse. Handles revealed on hover can be transparent at rest.',
					},
				},
				hovered: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '20.16.0',
						description:
							'Use for the background of a filled drag or resize handle on pointer hover. Pair a filled grip with color.icon.inverse.',
					},
				},
				pressed: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '20.16.0',
						description:
							'Use for the background of a filled handle from press through active dragging or resizing, including keyboard manipulation. Clear on release, completion, or cancellation. Show keyboard focus independently.',
					},
				},
			},
			disabled: {
				attributes: {
					group: 'paint',
					state: 'active',
					introduced: '0.0.15',
					description: 'Use for backgrounds of elements in a disabled state.',
				},
			},
			inverse: {
				subtle: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.8.3',
							description:
								'Use for backgrounds of elements on a bold background, such as in the buttons on spotlight cards.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.8.3',
							description: 'Use for the hovered state of color.background.inverse.subtle',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.8.3',
							description: 'Use for the pressed state of color.background.inverse.subtle',
						},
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
							'Use for background of form UI elements, such as text fields, checkboxes, and radio buttons.',
					},
				},
				hovered: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '0.6.0',
						description: 'Hovered state for color.background.input',
					},
				},
				pressed: {
					attributes: {
						group: 'paint',
						state: 'active',
						introduced: '0.6.0',
						description: 'Pressed state for color.background.input',
					},
				},
			},
			neutral: {
				'[default]': {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'The default background for neutral elements, such as default buttons.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hovered state for color.background.neutral',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state for color.background.neutral',
						},
					},
				},
				subtle: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description:
								'Use for the background of elements that appear to have no background in a resting state, such as subtle buttons and menu items.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hovered state for color.background.neutral.subtle',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state for color.background.neutral.subtle',
						},
					},
				},
				bold: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description:
								'A vibrant background option for neutral UI elements, such as announcement banners.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hovered state of color.background.neutral.bold',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state of color.background.neutral.bold',
						},
					},
				},
			},
			brand: {
				subtlest: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '1.13.0',
							description:
								'Use for the background of elements used to reinforce our brand, but with less emphasis.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '1.13.0',
							description: 'Hovered state of color.background.brand.subtlest.',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '1.13.0',
							description: 'Pressed state of color.background.brand.subtlest',
						},
					},
				},
				bold: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description:
								'Use for the background of elements used to reinforce our brand, but with more emphasis.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hovered state of color.background.brand.bold.',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state of color.background.brand.bold.',
						},
					},
				},
				boldest: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '1.13.0',
							description:
								'Use for the background of elements used to reinforce our brand, that need to stand out a lot.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '1.13.0',
							description: 'Hovered state of color.background.brand.boldest.',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '1.13.0',
							description: 'Pressed state of color.background.brand.boldest.',
						},
					},
				},
			},
			selected: {
				'[default]': {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.2',
							description:
								'Use for the background of an element that communicates selection, such as a selected navigation item, or the opened state of a dropdown trigger. Use color.background.selected.hovered or color.background.selected.pressed when interacting with a selected element. Selection is distinct from keyboard focus and hover alone.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.2',
							description:
								'Use for the background of an element that is selected and hovered. This preserves selection while showing pointer hover; do not use for an unselected element or keyboard focus alone.',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.2',
							description:
								'Use for the background of an element that is selected and being pressed. Return to color.background.selected or color.background.selected.hovered when the press ends and the element remains selected. Do not use for an unselected element or keyboard focus alone.',
						},
					},
				},
				bold: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.2',
							description:
								'Use for the bold background of selected controls, such as checked checkboxes and selected radio buttons. Pair with color.text.inverse or color.icon.inverse for foreground content. Do not use for primary actions or keyboard focus alone.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.2',
							description:
								'Use for the background of a selected control that uses color.background.selected.bold while it is hovered, such as a checked checkbox. Pair with color.text.inverse or color.icon.inverse for foreground content. Do not use for an unselected control or keyboard focus alone.',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.2',
							description:
								'Use for the background of a selected control that uses color.background.selected.bold while it is being pressed, such as a checked checkbox. Pair with color.text.inverse or color.icon.inverse for foreground content. Do not use for an unselected control or keyboard focus alone.',
						},
					},
				},
			},
			danger: {
				'[default]': {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description:
								'Use for backgrounds communicating critical information, such in error section messages.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hovered state for color.background.danger',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state for color.background.danger',
						},
					},
				},
				bold: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description:
								'A vibrant background option for communicating critical information, such as in danger buttons and error banners.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hovered state of color.background.danger.bold',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state of color.background.danger.bold',
						},
					},
				},
				subtler: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description:
								'Use for backgrounds of danger lozenges and badges to ensure accessibility and desired visual appearance.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description: 'Hovered state of color.background.danger.subtler',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description: 'Pressed state of color.background.danger.subtler',
						},
					},
				},
				subtle: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '13.2.0',
							description:
								'Background colour for non-interactive elements communicating critical danger information (e.g. semantic badges, status pills, callout chips). Sits between subtler and bold in visual emphasis. Not for interactive surfaces — see color.background.danger.bold or color.background.danger.subtler for interactive states.',
						},
					},
				},
			},
			warning: {
				'[default]': {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description:
								'Use for backgrounds communicating caution, such as in warning section messages.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hovered state for color.background.warning',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state for color.background.warning',
						},
					},
				},
				bold: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description:
								'A vibrant background option for communicating caution, such as in warning buttons and warning banners.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hovered state of color.background.warning.bold',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state of color.background.warning.bold',
						},
					},
				},
				subtler: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description:
								'Use for backgrounds of warning lozenges and badges to ensure accessibility and desired visual appearance.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description: 'Hovered state of color.background.warning.subtler',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description: 'Pressed state of color.background.warning.subtler',
						},
					},
				},
				subtle: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '13.2.0',
							description:
								'Background colour for non-interactive elements communicating caution (e.g. status pills, callout chips). Sits between subtler and bold in visual emphasis. Not for interactive surfaces — see color.background.warning.bold or color.background.warning.subtler for interactive states.',
						},
					},
				},
			},
			success: {
				'[default]': {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description:
								'Use for backgrounds communicating a favorable outcome, such as in success section messages.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hovered state for color.background.success',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state for color.background.success',
						},
					},
				},
				bold: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description:
								'A vibrant background option for communicating a favorable outcome, such as in checked toggles.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hovered state of color.background.success.bold',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state of color.background.success.bold',
						},
					},
				},
				subtler: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description:
								'Use for backgrounds of success lozenges and badges to ensure accessibility and desired visual appearance.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description: 'Hovered state of color.background.success.subtler',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description: 'Pressed state of color.background.success.subtler',
						},
					},
				},
				subtle: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '13.2.0',
							description:
								'Background colour for non-interactive elements communicating success (e.g. semantic badges, status pills, callout chips). Sits between subtler and bold in visual emphasis. Not for interactive surfaces — see color.background.success.bold or color.background.success.subtler for interactive states.',
						},
					},
				},
			},
			discovery: {
				'[default]': {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description:
								'Use for backgrounds communicating change or something new, such as in discovery section messages.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hover state for color.background.discovery',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state for color.background.discovery',
						},
					},
				},
				bold: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description:
								'A vibrant background option communicating change or something new, such as in onboarding spotlights.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hovered state of color.background.discovery.bold',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state of color.background.discovery.bold',
						},
					},
				},
				subtler: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description:
								'Use for backgrounds of discovery lozenges and badges to ensure accessibility and desired visual appearance.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description: 'Hovered state of color.background.discovery.subtler',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description: 'Pressed state of color.background.discovery.subtler',
						},
					},
				},
				subtle: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '13.2.0',
							description:
								'Background colour for non-interactive elements communicating discovery (e.g. semantic badges, status pills, callout chips). Sits between subtler and bold in visual emphasis. Not for interactive surfaces — see color.background.discovery.bold or color.background.discovery.subtler for interactive states.',
						},
					},
				},
			},
			information: {
				'[default]': {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description:
								'Use for backgrounds communicating information or something in-progress, such as in information section messages.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hovered state of color.background.information',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state of color.background.information',
						},
					},
				},
				bold: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description:
								'A vibrant background option for communicating information or something in-progress.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Hovered state of color.background.information.bold',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '0.6.0',
							description: 'Pressed state of color.background.information.bold',
						},
					},
				},
				subtler: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description:
								'Use for backgrounds of information lozenges and badges to ensure accessibility and desired visual appearance.',
						},
					},
					hovered: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description: 'Hovered state of color.background.information.subtler',
						},
					},
					pressed: {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '8.1.0',
							description: 'Pressed state of color.background.information.subtler',
						},
					},
				},
				subtle: {
					'[default]': {
						attributes: {
							group: 'paint',
							state: 'active',
							introduced: '13.2.0',
							description:
								'Background colour for non-interactive elements communicating information (e.g. semantic badges, status pills, callout chips). Sits between subtler and bold in visual emphasis. Not for interactive surfaces — see color.background.information.bold or color.background.information.subtler for interactive states.',
						},
					},
				},
			},
		},
	},
};

export default color;
