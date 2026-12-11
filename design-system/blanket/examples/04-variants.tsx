/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { useCallback, useEffect, useState } from 'react';

// Compiled supports the exact 144px offset, which is not an ADS spacing token.
import { css as compiledCss } from '@compiled/react';
import { bind } from 'bind-event-listener';

import Badge from '@atlaskit/badge/badge';
import Blanket from '@atlaskit/blanket/blanket';
import Button from '@atlaskit/button/default/button';
import { css, cssMap, jsx } from '@atlaskit/css';
import Heading from '@atlaskit/heading/heading';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Text } from '@atlaskit/primitives/compiled/text';
import Toggle from '@atlaskit/toggle/toggle';
import { token } from '@atlaskit/tokens';

const labelStyles = css({
	display: 'inline-block',
	color: token('color.text.subtlest'),
	font: token('font.body.small'),
	fontWeight: token('font.weight.semibold'),
	marginBlockEnd: token('space.050'),
	marginBlockStart: token('space.0'),
});

const blanketStyles = cssMap({
	root: {
		display: 'inline-flex',
		boxSizing: 'border-box',
		maxWidth: '144px',
		flexDirection: 'column',
		borderColor: token('color.border'),
		borderStyle: 'dashed',
		borderWidth: token('border.width'),
		borderRadius: token('radius.small'),
		pointerEvents: 'initial',
	},
});

const behindOffsetStyles = compiledCss({
	marginInlineStart: '144px',
});

const BasicExample = (): JSX.Element => {
	const [isTinted, setIsTinted] = useState(false);
	const toggleIsTinted = useCallback(() => {
		setIsTinted((isTinted) => !isTinted);
	}, [setIsTinted]);

	const [shouldAllowClickThrough, setShouldAllowClickThrough] = useState(true);
	const toggleShouldAllowClickThrough = useCallback(() => {
		setShouldAllowClickThrough((shouldAllowClickThrough) => !shouldAllowClickThrough);
	}, [setShouldAllowClickThrough]);

	const [countIncrementClicked, setCountIncrementClicked] = useState(0);
	const incrementCount = useCallback(() => {
		setCountIncrementClicked((count) => count + 1);
	}, [setCountIncrementClicked]);

	const [countBlanketClicked, setCountBlanketClicked] = useState(0);
	const incrementBlanketCountClicked = useCallback(() => {
		setCountBlanketClicked((countClicked) => countClicked + 1);
	}, []);

	// Remove the tint when Escape is pressed.
	useEffect(() => {
		if (!isTinted) {
			return;
		}
		return bind(window, {
			type: 'keydown',
			listener: (event) => {
				if (event.key === 'Escape') {
					setIsTinted(false);
				}
			},
		});
	}, [isTinted]);

	return (
		<Box>
			<Blanket
				isTinted={isTinted}
				shouldAllowClickThrough={shouldAllowClickThrough}
				onBlanketClicked={incrementBlanketCountClicked}
			>
				<Box backgroundColor="elevation.surface" xcss={blanketStyles.root}>
					<Heading size="large" testId="child-heading">
						Blanket children
					</Heading>
					<label css={labelStyles} htmlFor="is-tinted">
						Tint the blanket
					</label>
					<Toggle
						id="is-tinted"
						testId="is-tinted"
						onChange={toggleIsTinted}
						defaultChecked={isTinted}
						isChecked={isTinted}
					/>
					<label css={labelStyles} htmlFor="allow-click-through">
						Allow click through
					</label>
					<Toggle
						id="allow-click-through"
						testId="allow-click-through"
						onChange={toggleShouldAllowClickThrough}
						defaultChecked={shouldAllowClickThrough}
					/>
				</Box>
			</Blanket>
			<div css={behindOffsetStyles}>
				<Heading size="large">Behind blanket</Heading>
				<Inline alignBlock="center">
					<Button onClick={incrementCount} testId="increment">
						Increment
					</Button>
					<Badge testId="count-increment-clicked">{countIncrementClicked}</Badge>
				</Inline>
				<Inline alignBlock="center">
					<Text>Blanket clicked</Text>
					<Badge testId="count-blanket-clicked">{countBlanketClicked}</Badge>
				</Inline>
			</div>
		</Box>
	);
};

export default BasicExample;
