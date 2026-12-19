import React, { lazy, Suspense } from 'react';

import { loadMediaViewerChunk } from '../chunkLoaders';
import { shouldUseInsetViewer } from '../shouldUseInsetViewer';
import InsetModalSpinner from '../viewers/insetModalSpinner';
import ModalSpinner from '../viewers/modalSpinner';
import { MediaViewerPortal } from './portal';
import type { MediaViewerWithMediaClientConfigProps } from './types';

const MediaViewer = lazy(() =>
	loadMediaViewerChunk().then(({ MediaViewerWithErrorBoundary }) => ({
		default: MediaViewerWithErrorBoundary,
	})),
);

export default function AsyncMediaViewer(
	props: MediaViewerWithMediaClientConfigProps,
): React.JSX.Element {
	return (
		<Suspense
			fallback={
				shouldUseInsetViewer(props.extensions) ? (
					// In the viewer's portal, which puts it above the page as it does the viewer
					<MediaViewerPortal>
						<InsetModalSpinner />
					</MediaViewerPortal>
				) : (
					<ModalSpinner />
				)
			}
		>
			<MediaViewerPortal>
				<MediaViewer {...props} />
			</MediaViewerPortal>
		</Suspense>
	);
}
