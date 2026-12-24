/**
 * @jsxRuntime classic
 * @jsx jsx
 */
// eslint-disable-next-line @atlaskit/ui-styling-standard/no-global-styles, @atlaskit/ui-styling-standard/use-compiled, @typescript-eslint/consistent-type-imports
import { css, Global, jsx } from '@emotion/react';

import { fg } from '@atlaskit/platform-feature-flags/fg';

// Target marker text directly rather than depending on the editor root's focus
// state. The style-recalculation benefit still needs profiling on large documents.
const markerSelectionStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors, @atlaskit/ui-styling-standard/no-nested-selectors -- ProseMirror owns the decoration DOM; React cannot style its selection pseudo-element directly.
	'.ProseMirror:not([contenteditable="false"]) [data-selection-marker]::selection': {
		background: 'unset',
	},
});

/**
 * Hides the native highlight wherever the marker paints the selection, including inside inline
 * atom node views. The native selection is not restored while the editor is blurred, so any part
 * of it left on marker content would otherwise show through.
 */
const markerAndDescendantSelectionStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors, @atlaskit/ui-styling-standard/no-nested-selectors -- ProseMirror owns the decoration DOM; React cannot style its selection pseudo-element directly.
	'.ProseMirror:not([contenteditable="false"]) [data-selection-marker]::selection, .ProseMirror:not([contenteditable="false"]) [data-selection-marker] ::selection':
		{
			background: 'transparent',
		},
});

const hideSelectionStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors
	'.ProseMirror  *.danger::selection': {
		background: 'transparent',
	},
});

const getSelectionStyles = () => {
	if (fg('platform_editor_selection_marker_blur_fix')) {
		return markerAndDescendantSelectionStyles;
	}
	return markerSelectionStyles;
};

export const GlobalStylesWrapper = (): jsx.JSX.Element => {
	const selectionStyles = getSelectionStyles();

	return (
		<Global
			// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
			styles={[selectionStyles, hideSelectionStyles]}
		/>
	);
};
