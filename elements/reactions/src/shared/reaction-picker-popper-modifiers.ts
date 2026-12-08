import type { PopperProps } from '@atlaskit/popper/main';

export function getReactionPickerPopperModifiers(): PopperProps<{}>['modifiers'] {
	// Omit applyStyle because it throws client errors in the picker.
	return [
		{
			name: 'hide',
			enabled: false,
		},
		{
			name: 'offset',
			enabled: true,
			options: {
				offset: [0, 4],
			},
		},
		{
			name: 'flip',
			enabled: true,
			options: {
				flipVariations: true,
				boundariesElement: 'scrollParent',
			},
		},
	];
}
