import type { ReactNode, RefObject } from 'react';

import type { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import type { RegisteredMenuInteraction } from '@atlaskit/editor-common/registered-menu';
import type { SelectItemMode } from '@atlaskit/editor-common/type-ahead';
import type {
	TypeAheadSectionTitleDisplay,
	TypeAheadHandler,
	TypeAheadItem,
	TypeAheadStats,
} from '@atlaskit/editor-common/types/type-ahead';
import type { UiComponentFactoryParams } from '@atlaskit/editor-common/types/ui-components';
import type {
	EditorState,
	ReadonlyTransaction,
	Transaction,
} from '@atlaskit/editor-prosemirror/state';
import type { DecorationSet } from '@atlaskit/editor-prosemirror/view';

/*
 We currently can't easily move the type-ahead type declarations to this package
 because of circular dependencies with the editor-common package, as well
 as with the element-browser package.
 This was attempted in ED-26054 but was determined to be infeasible for this package.
*/
// eslint-disable-next-line @atlaskit/editor/no-re-export
export type { TypeAheadHandler } from '@atlaskit/editor-common/types';

import type { CloseSelectionOptions } from '../pm-plugins/constants';

export type TypeAheadError = 'FETCH_ERROR';

export type TypeAheadErrorInfo = {
	error: TypeAheadError;
} | null;

export type OnSelectItem = (props: { index: number; item: TypeAheadItem }) => void;

export interface TypeAheadStatsSerializable extends TypeAheadStats {
	serialize: () => TypeAheadStats;
}

export interface TypeAheadStatsModifier extends TypeAheadStatsSerializable {
	increaseArrowDown: () => void;
	increaseArrowUp: () => void;
}

export interface TypeAheadStatsMobileModifier extends TypeAheadStatsSerializable {
	closeTime: () => void;
	resetTime: () => void;
}

export type TypeAheadSectionTitleUpdateState = Pick<
	TypeAheadResolvedSection,
	'sectionTitleDisplay' | 'title'
>;

// The query decoration and the popup render in separate React roots.
export type ItemPanelRefs = {
	onAnchorDestroy?: () => void;
	query: RefObject<HTMLSpanElement>;
	onKeyDown: { current: RegisteredMenuInteraction['onKeyDown'] | null };
};

export type TypeAheadPluginState = {
	panelRefs?: ItemPanelRefs;
	activePanel?: TypeAheadItem;
	decorationElement: HTMLElement | null;
	decorationSet: DecorationSet;
	errorInfo: TypeAheadErrorInfo;
	inputMethod: TypeAheadInputMethod | null;
	/**
	 * True while results for the current query are pending. Only set when the
	 * `platform_editor_mention_picker_responsiveness` experiment is on.
	 */
	isLoading?: boolean;
	items: Array<TypeAheadItem>;
	query: string;
	/**
	 * If true, removes the trigger character from query when typeahead is closed
	 */
	removePrefixTriggerOnCancel?: boolean;
	sections: Array<TypeAheadResolvedSection>;
	sectionTitleUpdates: Record<string, TypeAheadSectionTitleUpdateState>;
	selectedIndex: number;
	stats: TypeAheadStatsSerializable | null;
	triggerHandler?: TypeAheadHandler;
	typeAheadHandlers: Array<TypeAheadHandler>;
};

export type TypeAheadResolvedSection = {
	endIndex: number;
	id: string;
	lozenge?: ReactNode;
	/**
	 * Section title display rules copied from the section definition and optional runtime updates.
	 */
	sectionTitleDisplay?: TypeAheadSectionTitleDisplay;
	startIndex: number;
	title: string;
};

export type OnInsertSelectedItemProps = {
	index: number;
	mode: SelectItemMode;
	query: string;
};

export type OnItemMatchProps = {
	mode: SelectItemMode;
	query: string;
};
export type OnInsertSelectedItem = (props: OnInsertSelectedItemProps) => void;
export type OnItemMatch = (props: OnItemMatchProps) => boolean;

export type OnTextInsertProps = {
	forceFocusOnEditor: boolean;
	setSelectionAt: CloseSelectionOptions;
	text: string;
};
export type OnTextInsert = (props: OnTextInsertProps) => void;

export type InsertionTransactionMeta = (editorState: EditorState) => Transaction | false;

type PopupMountPoints = Pick<
	UiComponentFactoryParams,
	'popupsMountPoint' | 'popupsBoundariesElement' | 'popupsScrollableElement'
>;
export type PopupMountPointReference = Record<'current', PopupMountPoints | null>;

export type CreateTypeAheadDecorations = (
	tr: ReadonlyTransaction,
	options: {
		inputMethod: TypeAheadInputMethod;
		reopenQuery?: string;
		triggerHandler: TypeAheadHandler;
	},
) => {
	decorationElement: HTMLElement | null;
	decorationSet: DecorationSet;
	stats: TypeAheadStatsSerializable | null;
	panelRefs?: ItemPanelRefs;
};

export type RemoveTypeAheadDecorations = (decorationSet?: DecorationSet) => boolean;

export type TypeAheadInputMethod =
	| INPUT_METHOD.INSERT_MENU
	| INPUT_METHOD.KEYBOARD
	| INPUT_METHOD.QUICK_INSERT
	| INPUT_METHOD.TOOLBAR
	/**
	 * For Typeahead - Empty line prompt experiment
	 * Clean up ticket ED-24824
	 */
	| 'blockControl';

export type TypeAheadPluginOptions = {
	isMobile?: boolean;
};

export interface TypeAheadPluginSharedState {
	/** The editable textbox for the active panel. */
	panelQueryElement?: HTMLElement | null;
	activePanel?: TypeAheadItem;
	currentHandler?: TypeAheadHandler;
	decorationElement: HTMLElement | null;
	decorationSet: DecorationSet;
	errorInfo: TypeAheadErrorInfo;
	isAllowed: boolean;
	isLoading?: boolean;
	isOpen: boolean;
	items: Array<TypeAheadItem>;
	query: string;
	sections: Array<TypeAheadResolvedSection>;
	selectedIndex: number;
	triggerHandler?: TypeAheadHandler;
}

export type OpenTypeAheadProps = {
	inputMethod: TypeAheadInputMethod;
	query?: string;
	removePrefixTriggerOnCancel?: boolean;
	triggerHandler: TypeAheadHandler;
};
