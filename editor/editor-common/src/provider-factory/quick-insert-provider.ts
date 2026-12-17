import type { ReactElement, Ref } from 'react';

import type { Node } from '@atlaskit/editor-prosemirror/model';
import type { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';
import type { RegisterMenuItem } from '@atlaskit/editor-ui-control-model/types';

import type { INPUT_METHOD } from '../analytics/types/enums';
import type { ExtensionApp } from '../extensions/types/extension-manifest';
import type { QuickInsertPreview } from '../quick-insert/preview';
import type { TypeAheadItem } from '../types/type-ahead';

export type QuickInsertActionInsert = (
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	node?: Node | Record<string, any> | string,
	opts?: { selectInlineNode?: boolean },
) => Transaction;

export type QuickInsertItemId =
	| 'hyperlink'
	| 'table'
	| 'helpdialog'
	| 'date'
	| 'media'
	| 'media-insert'
	| 'blockquote'
	| 'heading1'
	| 'heading2'
	| 'heading3'
	| 'heading4'
	| 'heading5'
	| 'heading6'
	| 'codeblock'
	| 'unorderedList'
	| 'feedbackdialog'
	| 'orderedList'
	| 'rule'
	| 'status'
	| 'mention'
	| 'emoji'
	| 'action'
	| 'decision'
	| 'infopanel'
	| 'notepanel'
	| 'successpanel'
	| 'warningpanel'
	| 'errorpanel'
	| 'custompanel'
	| 'layout'
	| 'expand'
	| 'placeholderText'
	| 'datasource'
	| 'loom'
	| 'onecolumnlayout'
	| 'twocolumnslayout'
	| 'threecolumnslayout'
	| 'fourcolumnslayout'
	| 'fivecolumnslayout'
	| 'syncBlock'
	| 'aiSpeechToText'
	| 'aiImageGeneration';

/** Insert-menu hosts keep interaction policy outside of the shared Editor packages. */
export type InsertMenuSurface = 'toolbar' | 'element-browser';

export type InsertMenuItemTriggerProps = {
	'aria-controls'?: string;
	id?: string;
	/** Override insertion-selection appearance without changing keyboard focus. */
	isSelected?: boolean;
	ref?: Ref<HTMLElement>;
};

export type InsertMenuItemWrapperProps = {
	isActive: boolean;
	renderItem: (triggerProps?: InsertMenuItemTriggerProps) => ReactElement;
	surface: InsertMenuSurface;
};

export type QuickInsertItem = TypeAheadItem & {
	/**
	 * What to do on insert
	 *
	 * @note This logic is only called if the item is accessed without a search
	 * If a search occurs -- then a separate insert action is called
	 * @see packages/editor/editor-core/src/plugins/insert-block/ui/ToolbarInsertBlock/index.tsx for details
	 */
	action: (
		insert: QuickInsertActionInsert,
		state: EditorState,
		source?:
			| INPUT_METHOD.TOOLBAR
			| INPUT_METHOD.INSERT_MENU
			| INPUT_METHOD.QUICK_INSERT
			| INPUT_METHOD.ELEMENT_BROWSER,
	) => Transaction | false;
	/** App contributing this item. */
	app?: ExtensionApp;

	/** categories where to find the item */
	categories?: Array<string>;
	/**
	 * The Quick Insert category for this item. Takes precedence over the
	 * legacy `categories` field while both are supported.
	 */
	category?: string;
	/** indicates if the item will be highlighted where appropriate (plus menu for now) */
	featured?: boolean;
	/** optional identifier */
	id?: QuickInsertItemId;
	/** Returns true when the item should not be shown in Quick Insert results. */
	isHidden?: () => boolean;
	/** other names used to find the item */
	keywords?: Array<string>;
	/**
	 * Return false to retain the menu without selecting/inserting this item.
	 * With showFeedback=false this must not open feedback or move focus.
	 * Decisions must be synchronous so actions run in their original event handler.
	 */
	onBeforeSelect?: (options: { showFeedback?: boolean; surface: InsertMenuSurface }) => boolean;
	/** Optional visual and attribution content shown while this item is selected. */
	preview?: QuickInsertPreview;
	/**
	 * Registered key of the matching item in the registered Quick Insert menu, from
	 * `@atlaskit/editor-common/quick-insert/keys`. Lets analytics name native items the same way
	 * in both menus.
	 */
	registeredKey?: string;
	/** Optional wrapper; trigger bindings must be forwarded to the actual menu control. */
	renderMenuItemWrapper?: (props: InsertMenuItemWrapperProps) => ReactElement;
};

export type QuickInsertOptions<T> = {
	/** Report additional commands before the initial items resolve, without waiting for them. */
	deferQuickInsert: (pending: Promise<T>) => void;
};

export type QuickInsertProvider = {
	/** Registered leaf items for the Quick Insert browse menu. */
	getComponents?: () => Promise<Array<RegisterMenuItem>>;
	getItems: (options?: QuickInsertOptions<QuickInsertProvider>) => Promise<Array<QuickInsertItem>>;
};
