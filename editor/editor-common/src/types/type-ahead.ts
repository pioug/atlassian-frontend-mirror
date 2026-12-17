import type { ReactElement, ReactNode } from 'react';

import type { IntlShape } from 'react-intl';

import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';
import type { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';

import type { TypeAheadPayload } from '../analytics/types/type-ahead';
import type { InsertContentCallback } from '../insert';
import type { RegisteredItemRankResolver } from '../registered-menu/item-rank';
import type { SelectItemMode, TypeAheadAvailableNodes } from '../type-ahead';
import type { EditorCommand } from '../types';

type TypeAheadForceSelectProps = {
	editorState: EditorState;
	items: Array<TypeAheadItem>;
	query: string;
};

export interface TypeAheadStats {
	endedAt: number;
	keyCount: {
		arrowDown: number;
		arrowUp: number;
	};
	startedAt: number;
}

export type TypeAheadItemRenderProps = {
	isSelected: boolean;
	onClick: () => void;
	onHover: () => void;
};

export type TypeAheadSelectItem = (
	state: EditorState,
	item: TypeAheadItem,
	insert: InsertContentCallback,
	meta: {
		mode: SelectItemMode;
		query: string;
		sourceListItem: Array<TypeAheadItem>;
		stats: TypeAheadStats;
	},
) => Transaction | false;

export type TypeAheadItem = {
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	[key: string]: any;
	description?: string;
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	icon?: () => ReactElement<any>;
	// Offline editing work - when we move away from `PluginOptions` (to be deprecated) for editor we need to avoid this
	// but for now this greatly simplifies our work
	isDisabledOffline?: boolean;
	key?: string | number;
	keyshortcut?: string;
	lozenge?: ReactNode;
	priority?: number;
	/**
	 * Describes a panel owned by the plugin that provides this item. Mentions uses
	 * it to keep the recipient editable in the `inline_invite_from_mentions_v2` experiment.
	 */
	panel?: {
		/** The query that produced this item. */
		query: string;
		/** Initial editable text when it differs from the query. */
		draft?: string;
		/** Recheck availability when the user selects this item. */
		isAvailable?: () => boolean;
		/** Whether the panel stays open for the edited query. */
		keepOpen?: (query: string) => boolean;
		/** Reports an accepted panel opening when the owning handler has an analytics event factory. */
		onOpen?: (createAnalyticsEvent: CreateUIAnalyticsEvent) => void;
	};
	render?: (props: TypeAheadItemRenderProps) => React.ReactElement<TypeAheadItemRenderProps> | null;
	testId?: string;
	title: string;
};

export type TypeAheadSection = {
	filter: (item: TypeAheadItem) => boolean;
	id: string;
	limit?: number;
	lozenge?: ReactNode;
	sectionTitleDisplay?: TypeAheadSectionTitleDisplay;
	title: string;
};

export type TypeAheadSectionTitleDisplay = {
	/**
	 * Keeps this section's title visible when it is the only section with matching items.
	 * Does not render the title for an empty section and does not override
	 * `showWhenQueryPresent: false`.
	 */
	showWhenOnlySection?: boolean;
	/**
	 * Controls whether this section's title stays visible once the typeahead query is non-empty.
	 * Defaults to true. Grouping, ordering, and section limits still apply when false.
	 */
	showWhenQueryPresent?: boolean;
};

export type TypeAheadSectionTitleUpdate = {
	id: string;
	/**
	 * Updates display rules for this section title in the current typeahead session.
	 */
	sectionTitleDisplay?: TypeAheadSectionTitleDisplay;
	title: string;
};

export type TypeAheadForceSelect = (props: TypeAheadForceSelectProps) => TypeAheadItem | undefined;

/**
 * Multi-emit contract returned by `TypeAheadHandler.subscribeToItemsUpdates`.
 *
 * The runtime awaits `initial` to render the dropdown's first frame,
 * then re-renders with whatever each `subscribe` callback delivers
 * thereafter. The returned unsubscribe function is called when the
 * query changes or the component unmounts.
 */
export type TypeAheadItemsUpdate = {
	initial: Promise<Array<TypeAheadItem>>;
	/**
	 * Subscribe to incremental updates from this `TypeAheadItemsUpdate`.
	 *
	 * **Single-subscriber contract.** Implementations are NOT required
	 * to support multiple concurrent subscribers; calling `subscribe`
	 * twice on the same instance may silently overwrite the first
	 * callback. The runtime calls this once per filter cycle, and a
	 * fresh `TypeAheadItemsUpdate` is produced by
	 * `subscribeToItemsUpdates` for every query, so fan-out is never
	 * needed in practice.
	 *
	 * The returned function unsubscribes the callback and releases any
	 * underlying transport. The runtime calls it on query change or
	 * component unmount.
	 */
	subscribe: (update: (items: Array<TypeAheadItem>) => void) => () => void;
};

export type MoreOptionsButtonConfig = {
	ariaLabel?: string;
	iconBefore?: ReactNode;
	onClick: EditorCommand;
	title: string;
};

export type TypeAheadHandler = {
	/**
	 * Optional predicate evaluated before the typeahead opens. When false, the
	 * trigger remains as ordinary editor text.
	 */
	canOpen?: () => boolean;
	/** Custom regex must have a capture group around trigger so it's possible to
	 * use it without needing to scan through all triggers again */
	customRegex?: string;

	/** Handler executes logic when TypeAhead is dismissed */
	dismiss?: (props: {
		editorState: EditorState;
		query: string;
		stats: TypeAheadStats;
		wasItemInserted?: boolean;
	}) => void;

	/** Handler returns typeahead item based on query. Used to find which item to insert. */
	forceSelect?: TypeAheadForceSelect;

	getHighlight?: (state: EditorState) => JSX.Element | null;

	/** Handler returns an array of TypeAheadItem based on query to be displayed in the TypeAhead */
	getItems: (props: { editorState: EditorState; query: string }) => Promise<Array<TypeAheadItem>>;

	getMoreOptionsButtonConfig?: (intl: IntlShape) => MoreOptionsButtonConfig;

	/** Overrides parent ranks in registered menus; does not reorder legacy getItems results. */
	getRegisteredItemRank?: RegisteredItemRankResolver;

	/** Optional section definitions used by type-ahead menu to group items */
	getSections?: (props: { intl: IntlShape }) => Array<TypeAheadSection>;

	headless?: boolean;

	id: TypeAheadAvailableNodes;
	onInvokeAnalytics?: TypeAheadPayload;

	/** Called once when selecting a result opens its intermediate panel. */
	onItemPanelOpen?: (
		state: EditorState,
		item: TypeAheadItem,
		meta: Parameters<TypeAheadSelectItem>[3],
	) => void;

	/** Handler executes logic when TypeAhead opens */
	onOpen?: (editorState: EditorState) => void;

	/**
	 * Registry key for a custom menu root. The root must call registerInteraction
	 * from RegisteredMenuContext so the host can show the popup and connect keyboard navigation.
	 * The same context supplies the current query and selection action.
	 */
	registeredMenuKey?: string;

	/** Handler returns a transaction which inserts the TypeAheadItem into the doc */
	selectItem: TypeAheadSelectItem;

	/** Lets a handler with a subscription use getItems for queries that do not need updates. */
	shouldSubscribeToItemsUpdates?: (props: { editorState: EditorState; query: string }) => boolean;

	/**
	 * Optional opt-in to multi-emit. When enabled for a query, the type-ahead
	 * runtime calls this instead of `getItems` and renders the dropdown
	 * progressively as updates arrive.
	 *
	 * Returns:
	 *  - `initial`: a Promise that resolves with the first set of items
	 *    to show. Replaces the single-shot `getItems` Promise.
	 *  - `subscribe(update)`: registers a callback that fires with a
	 *    fresh items array whenever the underlying provider has more
	 *    results (for example: "people first, then merged people +
	 *    agents" for the Rovo Chat mention provider). Returns an
	 *    unsubscribe function that the runtime calls on query change
	 *    or component unmount.
	 *
	 * Existing handlers using only `getItems` continue to work
	 * unchanged. This field is purely additive.
	 */
	subscribeToItemsUpdates?: (props: {
		editorState: EditorState;
		query: string;
	}) => TypeAheadItemsUpdate;

	/** Pattern that will trigger the TypeAhead */
	trigger: string;
};
