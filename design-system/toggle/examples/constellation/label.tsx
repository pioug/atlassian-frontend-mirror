/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	label: {
		font: token('font.body.small'),
		fontWeight: token('font.weight.semibold'),
		color: token('color.text.subtle'),
		display: 'inline-block',
		marginBottom: token('space.050'),
		marginTop: 0,
	},
});

export function Label(
	props: React.DetailedHTMLProps<React.LabelHTMLAttributes<HTMLLabelElement>, HTMLLabelElement>,
): React.JSX.Element {
	return (
		<Box>
			<label {...(props as any)} htmlFor={props.htmlFor} css={styles.label} />
		</Box>
	);
}
