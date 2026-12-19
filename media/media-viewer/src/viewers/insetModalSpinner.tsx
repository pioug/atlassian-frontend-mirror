/**
 * Module loaded synchronously.
 * Must minimise dependencies.
 * */

/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { css, jsx } from '@compiled/react';

import Spinner from '@atlaskit/spinner/spinner';

import { InsetViewerProvider } from '../insetViewerContext';
import { Blanket, InsetViewerShell } from '../viewerFrame';

// Centres the spinner in the empty frame
const spinnerStyles = css({
	display: 'flex',
	flexGrow: 1,
	alignItems: 'center',
	justifyContent: 'center',
});

// The inset viewer's blanket and frame, empty but for a spinner, while the viewer loads
const InsetModalSpinner = (): JSX.Element => (
	<InsetViewerProvider isInsetViewer>
		<Blanket data-testid="media-modal-spinner-blanket">
			<InsetViewerShell>
				<div css={spinnerStyles}>
					<Spinner size="large" appearance="inherit" testId="media-modal-spinner" />
				</div>
			</InsetViewerShell>
		</Blanket>
	</InsetViewerProvider>
);

export default InsetModalSpinner;
