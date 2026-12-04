/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { jsx, css } from '@compiled/react'; // eslint-disable-line @atlaskit/ui-styling-standard/use-compiled -- Ignored via go/DSP-18766

import { token } from '@atlaskit/tokens';

import { useIsInsetViewer } from '../../insetViewerContext';
import type { Children } from './styleWrappers';

const disabledArchiveDownloadButtonWrapperStyles = css({
	paddingTop: `${token('space.100')}`,
	// eslint-disable-next-line @atlaskit/design-system/use-tokens-space
	paddingRight: '7px',
	// eslint-disable-next-line @atlaskit/design-system/use-tokens-space
	paddingBottom: '5px',
	paddingLeft: `${token('space.100')}`,

	border: 'none',
	// eslint-disable-next-line @atlaskit/design-system/no-unsafe-design-token-usage
	borderRadius: token('radius.small', '3px'),
	backgroundColor: 'transparent',
	color: token('color.icon'),
	cursor: 'not-allowed',
});

// The same size as the enabled download button in the inset viewer, so its icon lines up with Close.
const insetViewerDisabledArchiveDownloadButtonWrapperStyles = css({
	paddingTop: token('space.050'),
	paddingRight: token('space.050'),
	paddingBottom: token('space.050'),
	paddingLeft: token('space.050'),
});

export const DisabledArchiveDownloadButtonWrapper = ({ children }: Children): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div
			css={[
				disabledArchiveDownloadButtonWrapperStyles,
				isInsetViewer && insetViewerDisabledArchiveDownloadButtonWrapperStyles,
			]}
			data-testid="media-disabledArchiveDownloadButton"
		>
			{children}
		</div>
	);
};
