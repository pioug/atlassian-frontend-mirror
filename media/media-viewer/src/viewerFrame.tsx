/**
 * Module loaded synchronously by the loading spinner.
 * Must minimise dependencies.
 * */

/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { type ReactNode } from 'react';

import { css, jsx } from '@compiled/react';

import { token } from '@atlaskit/tokens';

import { useIsInsetViewer } from './insetViewerContext';

const blanketStyles = css({
	position: 'fixed',
	top: 0,
	left: 0,
	bottom: 0,
	right: 0,
	// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage
	backgroundColor: '#22272B',
	// OVERLAY_Z_INDEX = 520;
	zIndex: 520,
	display: 'flex',
});

const insetViewerBlanketStyles = css({
	alignItems: 'center',
	justifyContent: 'center',
	backgroundColor: token('color.blanket'),
	paddingTop: token('space.300'),
	paddingRight: token('space.300'),
	paddingBottom: token('space.300'),
	paddingLeft: token('space.300'),
	boxSizing: 'border-box',
});

const insetViewerShellStyles = css({
	display: 'flex',
	flexDirection: 'column',
	position: 'relative',
	zIndex: 1,
	width: '100%',
	height: '100%',
	minHeight: 0,
	maxHeight: '100%',
	overflow: 'hidden',
	backgroundColor: token('elevation.surface.overlay'),
	borderRadius: token('radius.xlarge'),
	boxShadow: token('elevation.shadow.overlay'),
});

type Children = {
	children: ReactNode;
};

type BlanketProps = Children & {
	'data-testid'?: string | undefined;
	className?: string;
};
// We are keeping this data-testid since JIRA is still using it in their codebase to perform checks. Before removing this, we need to ensure this 'media-viewer-popup' test id is not being used anywhere else in other codebases
export const Blanket = ({
	'data-testid': datatestId,
	className,
	children,
}: BlanketProps): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div
			css={[blanketStyles, isInsetViewer && insetViewerBlanketStyles]}
			data-testid={datatestId}
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
			className={className}
			role="dialog"
			aria-modal="true"
			aria-labelledby="media.media-viewer.file.name"
		>
			{children}
		</div>
	);
};

export const InsetViewerShell = ({ children }: Children): JSX.Element => (
	<div css={insetViewerShellStyles}>{children}</div>
);
