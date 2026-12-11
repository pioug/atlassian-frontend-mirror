/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { Fragment } from 'react';

// Compiled preserves the visual regression's raw colors, which @atlaskit/css does not accept.
import { css, cssMap, jsx } from '@compiled/react';

import { type Placement, Popper } from '@atlaskit/popper/main';
import { Manager } from '@atlaskit/popper/manager';
import { Reference } from '@atlaskit/popper/reference';
import { token } from '@atlaskit/tokens';

const POPPER_OFFSET = 8;
const POPPER_FLIP_PADDING = 5;

const REF_WIDTH = 80;
const REF_HEIGHT = 40;
const SPACING = 35;

const styles = cssMap({
	popup: {
		background: 'white',
		borderColor: 'red',
		borderStyle: 'solid',
		borderWidth: token('border.width.selected'),
		borderRadius: token('radius.small'),
		maxWidth: '110px',
		minHeight: '20px',
		paddingBlockStart: token('space.100'),
		paddingInlineEnd: token('space.100'),
		paddingBlockEnd: token('space.100'),
		paddingInlineStart: token('space.100'),
		textOverflow: 'ellipsis',
		transition: 'opacity 200ms ease-in-out',
		boxShadow: token('elevation.shadow.overlay'),
	},
	referenceBox: {
		backgroundColor: token('color.background.brand.bold'),
		paddingBlockStart: token('space.100'),
		paddingInlineEnd: token('space.100'),
		paddingBlockEnd: token('space.100'),
		paddingInlineStart: token('space.100'),
		borderRadius: token('radius.small'),
		color: 'white',
		textAlign: 'center',
		width: `${REF_WIDTH - 20}px`,
		height: `${REF_HEIGHT - 20}px`,
		textOverflow: 'ellipsis',
	},
	referenceBoundaries: {
		background: 'lightblue',
		borderRadius: token('radius.small'),
		paddingBlockStart: token('space.100'),
		paddingInlineEnd: token('space.100'),
		paddingBlockEnd: token('space.100'),
		paddingInlineStart: token('space.100'),
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		width: 'fit-content',
		height: 'fit-content',
	},
});

const referenceShown = css({ opacity: 1 });
const referenceHidden = css({ opacity: 0 });

const BasicPopper = ({
	children,
	placement = 'bottom-start',
}: {
	children?: React.ReactNode;
	placement?: Placement;
}) => (
	<div css={styles.referenceBoundaries}>
		<Manager>
			<Reference>
				{({ ref }) => (
					<div ref={ref} css={styles.referenceBox}>
						Reference
					</div>
				)}
			</Reference>
			<Popper placement={placement}>
				{({ ref, style, placement, isReferenceHidden }) => (
					<div
						ref={ref}
						style={style}
						css={[styles.popup, referenceShown, isReferenceHidden && referenceHidden]}
						data-placement={placement}
					>
						{children || 'Popper'}
					</div>
				)}
			</Popper>
		</Manager>
	</div>
);

const Test = () => (
	<Fragment>
		{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
		<div style={{ display: 'flex' }}>
			<BasicPopper>Popper</BasicPopper>
			{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
			<div style={{ marginTop: -REF_HEIGHT, marginLeft: SPACING }}>
				<BasicPopper placement="right">Popper shifts along edge of window</BasicPopper>
			</div>
			<div
				style={{
					marginTop: -(REF_HEIGHT + POPPER_OFFSET),
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					marginLeft: SPACING,
				}}
			>
				<BasicPopper>Not visible when reference is obscured</BasicPopper>
			</div>
			<div
				style={{
					marginTop: REF_HEIGHT + POPPER_OFFSET,
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					marginLeft: SPACING,
				}}
			>
				<BasicPopper placement="top">Doesn't flip</BasicPopper>
			</div>
			<div
				style={{
					marginTop: REF_HEIGHT + POPPER_OFFSET - POPPER_FLIP_PADDING,
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					marginLeft: SPACING,
				}}
			>
				<BasicPopper placement="top">Flips when within 5px of viewport boundary</BasicPopper>
			</div>
		</div>
		<div style={{ marginLeft: -REF_WIDTH }}>
			<BasicPopper>Popper shifts along edge of window</BasicPopper>
		</div>
		<div
			// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
			style={{ marginTop: SPACING, marginLeft: -(REF_WIDTH + POPPER_OFFSET) }}
		>
			<BasicPopper>Not visible when reference is obscured</BasicPopper>
		</div>
	</Fragment>
);

const scrollContainerStyles = css({
	width: '1000px',
	margin: '0px',
	boxShadow: 'inset 0px 0px 0px 10px lightgrey',
});

const contentStyles = css({
	boxSizing: 'border-box',
	width: '200%',
	height: '200%',
});

const headingWrapperStyles = css({
	paddingBlockEnd: token('space.250'),
	paddingBlockStart: token('space.250'),
	paddingInlineEnd: token('space.250'),
	paddingInlineStart: token('space.250'),
});

const contentWrapperStyles = css({
	width: '90%',
	height: '400px',
	borderColor: 'black',
	borderStyle: 'solid',
	borderWidth: token('border.width'),
	boxShadow: 'inset 0px 0px 0px 10px lightgrey',
	marginBlockStart: token('space.250'),
	overflow: 'auto',
});

export default (): JSX.Element => (
	<div css={scrollContainerStyles}>
		<Test />
		<div css={headingWrapperStyles}>
			<h3>Scroll Container</h3>
		</div>
		<div
			css={contentWrapperStyles}
			// Tab index required here to support keyboard users scrolling the container
			// eslint-disable-next-line @atlassian/a11y/no-noninteractive-tabindex
			tabIndex={0}
			role="region"
			aria-label="Scrollable content"
		>
			<div css={contentStyles}>
				<Test />
			</div>
		</div>
	</div>
);
