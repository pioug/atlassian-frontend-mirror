import type { MediaADFAttrs } from '@atlaskit/adf-schema/media';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { ReadonlyTransaction, Transaction } from '@atlaskit/editor-prosemirror/state';
import type { MediaViewerExtensions } from '@atlaskit/media-viewer/types';
import { UNSAFE_expValNoExposure } from '@atlaskit/platform-feature-experiments/unsafe-exp-val-no-exposure';

import { isExternalMedia } from '../../ui/toolbar/utils';
import { getIdentifier } from './media-common';

// Whether `node` is the media node for `media`.
export const isMediaNodeFor = (node: PMNode | null | undefined, media: MediaADFAttrs): boolean =>
	node?.type.name === 'media' &&
	(isExternalMedia(media) ? node.attrs.url === media.url : node.attrs.id === media.id);

// The position of the media node for `media` inside the transaction's selection.
export const findMediaPosInSelection = (
	tr: Transaction | ReadonlyTransaction,
	media: MediaADFAttrs,
): number | undefined => {
	let mediaPos: number | undefined;
	tr.doc.nodesBetween(tr.selection.from, tr.selection.to, (node, pos) => {
		if (mediaPos === undefined && isMediaNodeFor(node, media)) {
			mediaPos = pos;
		}
		return mediaPos === undefined;
	});
	return mediaPos;
};

// Tells the consumer which item the viewer opened on, or that it closed, before the viewer renders.
// media-card does the same for the viewers it opens, and Media Viewer reports navigation.
export const reportMediaViewerItem = (
	extensions: MediaViewerExtensions | undefined,
	media: MediaADFAttrs | null,
	getMediaPos: () => number | undefined,
): void => {
	if (!UNSAFE_expValNoExposure('cc_comments_media_viewer_sidebar', 'isEnabled', false)) {
		return;
	}
	// No media means the viewer closed.
	if (!media) {
		extensions?.onSelectedItemChange?.(null);
		return;
	}
	extensions?.onSelectedItemChange?.(getIdentifier(media), getMediaPos);
};
