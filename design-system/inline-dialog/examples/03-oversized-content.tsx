/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { cssMap, jsx } from '@atlaskit/css';
import InlineDialog from '@atlaskit/inline-dialog/inline-dialog';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	centeredContainer: {
		display: 'flex',
		justifyContent: 'center',
	},
	oversized: {
		height: '2000px',
		width: '2000px',
		backgroundColor: token('color.background.warning.bold'),
	},
});

const scrollContainerStyles = {
	maxHeight: 'inherit',
	maxWidth: 'inherit',
	overflow: 'auto',
};

const targetStyles = {
	background: token('color.background.success.bold'),
	padding: '10px',
};

const dialogContentStyles = (
	// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
	<div style={scrollContainerStyles}>
		<div css={styles.oversized}>
			The orange box and the scrollable area should not break out of the inline-dialog area.
		</div>
	</div>
);

const InlineDialogOversizedExample = (): JSX.Element => (
	<div css={styles.centeredContainer}>
		<InlineDialog content={dialogContentStyles} isOpen>
			{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
			<div style={targetStyles}>I am the target</div>
		</InlineDialog>
	</div>
);

export default InlineDialogOversizedExample;
