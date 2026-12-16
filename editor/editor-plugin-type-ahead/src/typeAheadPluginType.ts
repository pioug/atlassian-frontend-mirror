import type { RegisteredMenuInteraction } from '@atlaskit/editor-common/registered-menu';
import type { SelectItemMode } from '@atlaskit/editor-common/type-ahead';
import type { Command } from '@atlaskit/editor-common/types/command';
import type {
	NextEditorPlugin,
	OptionalPlugin,
} from '@atlaskit/editor-common/types/next-editor-plugin';
import type {
	TypeAheadHandler,
	TypeAheadItem,
	TypeAheadSectionTitleUpdate,
} from '@atlaskit/editor-common/types/type-ahead';
import type { AnalyticsPlugin } from '@atlaskit/editor-plugin-analytics/analyticsPluginType';
import type { ConnectivityPlugin } from '@atlaskit/editor-plugin-connectivity/connectivityPluginType';
import type { ContextPanelPlugin } from '@atlaskit/editor-plugin-context-panel/contextPanelPluginType';
import type { FeatureFlagsPlugin } from '@atlaskit/editor-plugin-feature-flags/featureFlagsPluginType';
import type { MetricsPlugin } from '@atlaskit/editor-plugin-metrics/metrics-plugin-type';
import type { UiControlRegistryPlugin } from '@atlaskit/editor-plugin-ui-control-registry/ui-control-registry-plugin-type';
import type { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';

import type {
	TypeAheadPluginOptions,
	TypeAheadPluginSharedState,
	OpenTypeAheadProps,
} from './types';

type InsertTypeAheadItemProps = {
	contentItem: TypeAheadItem;
	mode?: SelectItemMode;
	query: string;
	sourceListItem: TypeAheadItem[];
	triggerHandler: TypeAheadHandler;
};

export type SubmitPanelItemProps = {
	/** The active panel instance supplied in shared state. */
	panel: TypeAheadItem;
	/** The item to insert using the current handler. */
	item: TypeAheadItem;
	/** Exact textbox value for which the panel was submitted. */
	query: string;
};

type CloseTypeAheadProps = {
	attachCommand?: Command;
	insertCurrentQueryAsRawText: boolean;
	/**
	 * The editor is focused after closing unless this is false.
	 */
	shouldFocus?: boolean;
};

/**
 * Type ahead plugin to be added to an `EditorPresetBuilder` and used with `ComposableEditor`
 * from `@atlaskit/editor-core`.
 */
export type TypeAheadPlugin = NextEditorPlugin<
	'typeAhead',
	{
		actions: {
			close: (props: CloseTypeAheadProps) => boolean;
			/** Return to results for the current draft if this panel is still open. */
			closeItemPanel?: (panel: TypeAheadItem) => boolean;
			/** Handle keys in the query and optionally notify the panel when its query anchor is removed. */
			registerPanelInteraction?: (
				panel: TypeAheadItem,
				onKeyDown: RegisteredMenuInteraction['onKeyDown'],
				onAnchorDestroy?: () => void,
			) => () => void;
			/** Insert the submitted item if the panel and live draft still match. */
			submitPanelItem?: (props: SubmitPanelItemProps) => boolean;
			findHandlerByTrigger: (trigger: string) => TypeAheadHandler | null;
			insert: (props: InsertTypeAheadItemProps) => boolean;
			isAllowed: (editorState: EditorState) => boolean;
			isOpen: (editorState: EditorState) => boolean;
			open: (props: OpenTypeAheadProps) => boolean;
			openAtTransaction: (props: OpenTypeAheadProps) => (tr: Transaction) => boolean;
			/**
			 * Updates the display title for an existing typeahead section in the current typeahead session.
			 *
			 * Optional `sectionTitleDisplay` rules can control whether the title stays visible once
			 * there is a query, or keep the title visible when this section is the only populated section.
			 */
			updateSectionTitle?: (props: TypeAheadSectionTitleUpdate) => boolean;
		};
		dependencies: [
			OptionalPlugin<AnalyticsPlugin>,
			OptionalPlugin<FeatureFlagsPlugin>,
			OptionalPlugin<ConnectivityPlugin>,
			OptionalPlugin<ContextPanelPlugin>,
			OptionalPlugin<MetricsPlugin>,
			OptionalPlugin<UiControlRegistryPlugin>,
		];
		pluginConfiguration: TypeAheadPluginOptions | undefined;
		sharedState: TypeAheadPluginSharedState;
	}
>;
