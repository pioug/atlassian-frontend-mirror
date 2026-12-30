import type { FileIdentifier } from '@atlaskit/media-client/identifier';
import { fg } from '@atlaskit/platform-feature-flags/fg';

const REMIX_IMAGE_SOURCE = /^remix:image:[^:]+$/u;

export const getMediaViewerImageLoadMode = (
	dataConsumerSource?: string,
): FileIdentifier['imageLoadMode'] =>
	// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
	fg('platform_media_viewer_use_binary') && REMIX_IMAGE_SOURCE.test(dataConsumerSource ?? '')
		? 'binary'
		: undefined;
