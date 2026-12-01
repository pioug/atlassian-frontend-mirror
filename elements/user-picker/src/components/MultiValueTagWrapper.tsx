/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { forwardRef, type ReactNode } from 'react';

// The two-layer focus shadow cannot be expressed with the strict shadow tokens in @atlaskit/css.
import { cssMap, jsx } from '@compiled/react';

import { token } from '@atlaskit/tokens';

const styles = cssMap({
	root: {
		display: 'flex',
		font: token('font.body.small'),
		borderRadius: token('radius.small'),
	},
	rounded: {
		borderRadius: token('radius.full'),
	},
	focused: {
		boxShadow: `0 0 0 ${token('border.width.focused')} ${token('elevation.surface')}, 0 0 0 ${token('space.050')} ${token('color.border.focused')}`,
		'@media (forced-colors: active)': {
			outlineColor: token('color.border.focused'),
			outlineOffset: token('border.width.focused'),
			outlineStyle: 'solid',
			outlineWidth: token('border.width.focused'),
		},
	},
	focusedCompact: {
		// The compact value container only leaves 2px around the tags.
		outlineColor: token('color.border.focused'),
		outlineStyle: 'solid',
		outlineWidth: token('border.width.focused'),
	},
});

type Props = {
	children: ReactNode;
	isCompact: boolean;
	isFocused: boolean;
	isRounded: boolean;
};

export const MultiValueTagWrapper: React.ForwardRefExoticComponent<
	Props & React.RefAttributes<HTMLSpanElement>
> = forwardRef<HTMLSpanElement, Props>(({ children, isCompact, isFocused, isRounded }, ref) => (
	<span
		ref={ref}
		css={[
			styles.root,
			isRounded && styles.rounded,
			isFocused && !isCompact && styles.focused,
			isFocused && isCompact && styles.focusedCompact,
		]}
		data-user-picker-multi-value
	>
		{children}
	</span>
));
