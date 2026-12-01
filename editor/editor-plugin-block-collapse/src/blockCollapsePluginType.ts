import type { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import type { EditorCommand } from '@atlaskit/editor-common/types/editor-command';
import type {
	NextEditorPlugin,
	OptionalPlugin,
} from '@atlaskit/editor-common/types/next-editor-plugin';
import type { AnalyticsPlugin } from '@atlaskit/editor-plugin-analytics/analyticsPluginType';
import type { UiControlRegistryPlugin } from '@atlaskit/editor-plugin-ui-control-registry/ui-control-registry-plugin-type';

export type BlockCollapseSection = {
	from: number;
	headingPos: number;
	to: number;
};

export type BlockCollapseSharedState = {
	collapsedHeadingPositions: ReadonlySet<number>;
	collapsedSectionEnds: ReadonlyMap<number, number>;
};

export type BlockCollapsePlugin = NextEditorPlugin<
	'blockCollapse',
	{
		commands: {
			collapseHeadingsAtPositions: (positions: number[]) => EditorCommand;
			expandHeading: (headingPos: number) => EditorCommand;
			expandHeadingsContainingRange: (from: number, to: number) => EditorCommand;
			/**
			 * Pass `inputMethod` for user-initiated toggles so the toggle is tracked in analytics.
			 */
			toggleHeading: (
				headingPos: number,
				inputMethod?: INPUT_METHOD.BUTTON | INPUT_METHOD.KEYBOARD,
			) => EditorCommand;
		};
		dependencies: [OptionalPlugin<AnalyticsPlugin>, OptionalPlugin<UiControlRegistryPlugin>];
		sharedState: BlockCollapseSharedState | undefined;
	}
>;
