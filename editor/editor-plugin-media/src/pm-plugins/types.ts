import type { MediaADFAttrs } from '@atlaskit/adf-schema/media';
import type { Layout as MediaSingleLayout } from '@atlaskit/adf-schema/rich-media-common';
import type { InsertMediaVia } from '@atlaskit/editor-common/analytics/types/insert-events';
import type { Dispatch } from '@atlaskit/editor-common/event-dispatcher';
import type { MediaProvider } from '@atlaskit/editor-common/provider-factory/media-provider';
import type { Node as PMNode, Slice } from '@atlaskit/editor-prosemirror/model';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import type { Identifier } from '@atlaskit/media-client/identifier';
import type { MediaClientConfig } from '@atlaskit/media-core/auth';

import type {
	MediaOptions,
	MediaState,
	MediaStateEventSubscriber,
	ProsemirrorGetPosHandler,
} from '../types';
import type { MediaPluginOptions } from '../types/media-plugin-options';
import type { MediaDropTargets } from './media-drop-target';
import type PickerFacade from './picker-facade';

export interface MediaNodeWithPosHandler {
	getPos: ProsemirrorGetPosHandler;
	node: PMNode;
}

export interface MediaPluginState {
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	addPendingTask: (promise: Promise<any>) => void;
	allowInlineImages?: boolean;
	allowsUploads: boolean;
	allUploadsFinished: boolean;
	clearInternalDragHover: () => void;
	clone: () => MediaPluginState;
	currentMaxWidth?: number;
	destroy: () => void;
	dispatch?: Dispatch;
	dropInternalMediaDrag: (event: DragEvent, slice: Slice, moved: boolean) => boolean;
	dropTargets: MediaDropTargets | undefined;
	editingMediaSinglePos?: number;
	element?: HTMLElement;
	endInternalDrag: () => void;
	findMediaNode: (id: string) => MediaNodeWithPosHandler | null;
	getMediaOptions: () => MediaPluginOptions;
	handleDrag: (dragState: 'enter' | 'leave') => void;
	handleDragOver: (event: DragEvent) => void;
	handleDrop: (event: DragEvent, traceContext: { traceId: string }) => false | (() => void);
	handleMediaGroupUpdate: (oldNodes: PMNode[], newNodes: PMNode[]) => void;
	handleMediaNodeMount: (node: PMNode, getPos: ProsemirrorGetPosHandler) => void;
	handleMediaNodeRemoval: (node: PMNode | undefined, getPos: ProsemirrorGetPosHandler) => void;
	handleMediaNodeUnmount: (oldNode: PMNode) => void;
	ignoreLinks: boolean;
	insertFile: (
		mediaState: MediaState,
		onMediaStateChanged: MediaStateEventSubscriber,
		pickerType?: string,
		insertMediaVia?: InsertMediaVia,
	) => void;
	internalDragHover?: number;
	internalDragSource?: number;
	isFullscreen: boolean;
	isIdentifierInEditorScope: (identifier: Identifier) => boolean;
	// Media Viewer State
	isMediaViewerVisible?: boolean;
	isResizing: boolean;
	lastAddedMediaSingleFileIds: { id: string; selectionPosition: number }[];
	layout: MediaSingleLayout;
	mediaClientConfig?: MediaClientConfig;
	mediaNodes: MediaNodeWithPosHandler[];
	mediaOptions?: MediaOptions;
	mediaProvider?: MediaProvider;
	mediaViewerSelectedMedia?: MediaADFAttrs;
	// The document position of the media node the viewer opened on.
	mediaViewerSelectedMediaPos?: number;
	onPopupPickerClose: () => void;
	onPopupToggle: (onPopupToogleCallback: (isOpen: boolean) => void) => void;
	options: MediaPluginOptions;
	pickerPromises: Array<Promise<PickerFacade>>;
	pickers: PickerFacade[];
	removeSelectedMediaContainer: () => boolean;
	replaceMediaFileId: string | null;
	replaceMediaTargetDisplayHeight: number | null;
	resizingWidth: number;
	selectedMediaContainerNode: () => PMNode | undefined;
	setBrowseFn: (browseFn: () => void) => void;
	setIsResizing: (isResizing: boolean) => void;
	setMediaProvider: (mediaProvider?: Promise<MediaProvider>) => Promise<void>;
	setResizingWidth: (width: number) => void;
	setView: (view: EditorView) => void;
	shouldAnimateInsertedContent?: boolean;
	showDropzone: boolean;
	showEditingDialog?: boolean;
	showMediaPicker: () => void;
	showMediaPickerForReplace: () => void;

	splitMediaGroup: () => boolean;
	startInternalMediaDrag: (event: DragEvent) => Node | undefined;
	subscribeToUploadInProgressState: (fn: (isUploading: boolean) => void) => void;
	trackOutOfScopeIdentifier: (identifier: Identifier) => void;

	unsubscribeFromUploadInProgressState: (fn: (isUploading: boolean) => void) => void;

	updateAndDispatch: (
		props: Partial<
			Pick<
				this,
				'allowsUploads' | 'allUploadsFinished' | 'isFullscreen' | 'videoControlsWrapperRef'
			>
		>,
	) => void;

	updateElement: () => void;

	updateInternalDragHover: (event: DragEvent) => void;
	updateMediaSingleNodeAttrs: (id: string, attrs: object) => undefined | boolean;

	uploadMediaClientConfig?: MediaClientConfig;
	/** Initial upload capability resolution; does not grant permission to upload. */
	uploadStatus?: 'pending' | 'available' | 'unavailable';
	videoControlsWrapperRef?: HTMLElement;
	waitForMediaUpload: boolean;
	waitForPendingTasks: (
		timeout?: number,
		lastTask?: Promise<MediaState | null>,
	) => Promise<MediaState | null>;
}

export type EventInput = 'keyboard' | 'mouse' | 'floatingToolBar';
