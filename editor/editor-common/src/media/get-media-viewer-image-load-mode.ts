import type { FileIdentifier } from '@atlaskit/media-client/identifier';
import { fg } from '@atlaskit/platform-feature-flags/fg';

const REMIX_IMAGE_SOURCE = /^remix:image:[^:]+$/u;

export const getMediaViewerImageLoadMode = (
	dataConsumerSource?: string,
): FileIdentifier['imageLoadMode'] =>
	fg('platform_media_viewer_use_binary') && REMIX_IMAGE_SOURCE.test(dataConsumerSource ?? '')
		? 'binary'
		: undefined;
