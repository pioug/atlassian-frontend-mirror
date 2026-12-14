/**
 * The single call site for the image viewer chunk, shared by `ItemViewerBase`
 * and the warm-up in `./preload`; see `./chunkLoaders`.
 */
export const loadImageViewerChunk = (): Promise<typeof import('./viewers/image')> =>
	import(/* webpackChunkName: "@atlaskit-internal_imageViewer" */ './viewers/image');
