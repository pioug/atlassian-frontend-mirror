import { wb, type WorkbenchExample } from '@atlassian/workbench';

import { default as KitchenSinkExample } from './0-kitchen-sink';
import { default as BasicComposableEditorExample } from './1-basic-composable-editor';
import { default as ChromelessEditorComponentComposableExample } from './1-chromeless-editor-component-composable';
import { default as CommentEditorComponentComposableExample } from './1-comment-editor-component-composable';
import { default as ComposableEditorCustomToolbarExample } from './1-composable-editor-custom-toolbar';
import { default as FullPageEditorComposableExample } from './1-full-page-editor-composable';
import { default as LegacyEditorMigratorExample } from './1-legacy-editor-migrator';
import { default as LiveViewComposableEditorExample } from './1-live-view-composable-editor';
import { default as CommentExample } from './2-comment';
import { default as CommentBitbucketExample } from './2-comment-bitbucket';
import { default as CommentConfluenceExample } from './2-comment-confluence';
import { default as CommentJiraBentoExample } from './2-comment-jira-bento';
import { default as CommentMaxContentSizeExample } from './2-comment-max-content-size';
import { default as CommentWithJiraCardsExample } from './2-comment-with-jira-cards';
import { default as CommentWithResizingExample } from './2-comment-with-resizing';
import { default as CollabExample } from './3-collab';
import { default as FullPageExample } from './5-full-page';
import { default as FullPageConfluenceExample } from './5-full-page-confluence';
import { default as FullPageConfluenceHydratableExample } from './5-full-page-confluence-hydratable';
import { default as FullPageConfluenceLimitedModeExample } from './5-full-page-confluence-limited-mode';
import { default as FullPageTemplateContextPanelExample } from './5-full-page-template-context-panel';
import { default as FullPageTemplateContextPanelAlwaysOpenExample } from './5-full-page-template-context-panel-always-open';
import { default as FullPageWithConfluenceFlexibleBlockCardsExample } from './5-full-page-with-confluence-flexible-block-cards';
import { default as FullPageWithConfluenceSmartCardsExample } from './5-full-page-with-confluence-smart-cards';
import { default as FullPageWithXExtensionsExample } from './5-full-page-with-x-extensions';
import { default as ChromelessExample } from './10-chromeless';
import { default as CollaborativeEditingExample } from './21-collaborative-editing';
import { default as AnnotationExperimentExample } from './26-annotation-experiment';
import { default as JiraCloneExample } from './30-jira-clone';
import { default as AdfViewerDACExample } from './31-adf-viewer-DAC';
import { default as FullPageClickToEditExample } from './32-full-page-click-to-edit';
import { default as JiraCloneRightPanelExample } from './33-jira-clone-right-panel';
import { default as MentionsProfileCardOptionsExample } from './41-mentions-profile-card-options';
import { default as LibraExample } from './99-libra';
import { default as LibraComposableEditorExample } from './99-libra-composable-editor';
import { default as LibraConfluenceFullPageEditorExample } from './99-libra-confluence-full-page-editor';
import { default as TestingExample } from './99-testing';
import { default as EditorCommentInModalExample } from './999-editor-comment-in-modal';
import { default as RendererToEditorInitialFocusExample } from './renderer-to-editor-initial-focus';

export const KitchenSink: WorkbenchExample<typeof KitchenSinkExample> = wb(KitchenSinkExample);
export const BasicComposableEditor: WorkbenchExample<typeof BasicComposableEditorExample> = wb(
	BasicComposableEditorExample,
);
export const ChromelessEditorComponentComposable: WorkbenchExample<
	typeof ChromelessEditorComponentComposableExample
> = wb(ChromelessEditorComponentComposableExample);
export const CommentEditorComponentComposable: WorkbenchExample<
	typeof CommentEditorComponentComposableExample
> = wb(CommentEditorComponentComposableExample);
export const ComposableEditorCustomToolbar: WorkbenchExample<
	typeof ComposableEditorCustomToolbarExample
> = wb(ComposableEditorCustomToolbarExample);
export const FullPageEditorComposable: WorkbenchExample<typeof FullPageEditorComposableExample> =
	wb(FullPageEditorComposableExample);
export const LegacyEditorMigrator: WorkbenchExample<typeof LegacyEditorMigratorExample> = wb(
	LegacyEditorMigratorExample,
);
export const LiveViewComposableEditor: WorkbenchExample<typeof LiveViewComposableEditorExample> =
	wb(LiveViewComposableEditorExample);
export const Chromeless: WorkbenchExample<typeof ChromelessExample> = wb(ChromelessExample);
export const CommentBitbucket: WorkbenchExample<typeof CommentBitbucketExample> =
	wb(CommentBitbucketExample);
export const CommentConfluence: WorkbenchExample<typeof CommentConfluenceExample> =
	wb(CommentConfluenceExample);
export const CommentJiraBento: WorkbenchExample<typeof CommentJiraBentoExample> =
	wb(CommentJiraBentoExample);
export const CommentMaxContentSize: WorkbenchExample<typeof CommentMaxContentSizeExample> = wb(
	CommentMaxContentSizeExample,
);
export const CommentWithJiraCards: WorkbenchExample<typeof CommentWithJiraCardsExample> = wb(
	CommentWithJiraCardsExample,
);
export const CommentWithResizing: WorkbenchExample<typeof CommentWithResizingExample> = wb(
	CommentWithResizingExample,
);
export const Comment: WorkbenchExample<typeof CommentExample> = wb(CommentExample);
export const CollaborativeEditing: WorkbenchExample<typeof CollaborativeEditingExample> = wb(
	CollaborativeEditingExample,
);
export const AnnotationExperiment: WorkbenchExample<typeof AnnotationExperimentExample> = wb(
	AnnotationExperimentExample,
);
export const Collab: WorkbenchExample<typeof CollabExample> = wb(CollabExample);
export const JiraClone: WorkbenchExample<typeof JiraCloneExample> = wb(JiraCloneExample);
export const AdfViewerDAC: WorkbenchExample<typeof AdfViewerDACExample> = wb(AdfViewerDACExample);
export const FullPageClickToEdit: WorkbenchExample<typeof FullPageClickToEditExample> = wb(
	FullPageClickToEditExample,
);
export const JiraCloneRightPanel: WorkbenchExample<typeof JiraCloneRightPanelExample> = wb(
	JiraCloneRightPanelExample,
);
export const MentionsProfileCardOptions: WorkbenchExample<
	typeof MentionsProfileCardOptionsExample
> = wb(MentionsProfileCardOptionsExample);
export const FullPageConfluenceHydratable: WorkbenchExample<
	typeof FullPageConfluenceHydratableExample
> = wb(FullPageConfluenceHydratableExample);
export const FullPageConfluenceLimitedMode: WorkbenchExample<
	typeof FullPageConfluenceLimitedModeExample
> = wb(FullPageConfluenceLimitedModeExample);
// The media toolbar shows the image editing button only when this experiment is on.
export const FullPageConfluence: WorkbenchExample<typeof FullPageConfluenceExample> = wb(
	FullPageConfluenceExample,
	{
		defaultExps: {
			platform_editor_add_image_editing: { isEnabled: true },
		},
	},
);
export const FullPageTemplateContextPanelAlwaysOpen: WorkbenchExample<
	typeof FullPageTemplateContextPanelAlwaysOpenExample
> = wb(FullPageTemplateContextPanelAlwaysOpenExample);
export const FullPageTemplateContextPanel: WorkbenchExample<
	typeof FullPageTemplateContextPanelExample
> = wb(FullPageTemplateContextPanelExample);
export const FullPageWithConfluenceFlexibleBlockCards: WorkbenchExample<
	typeof FullPageWithConfluenceFlexibleBlockCardsExample
> = wb(FullPageWithConfluenceFlexibleBlockCardsExample);
export const FullPageWithConfluenceSmartCards: WorkbenchExample<
	typeof FullPageWithConfluenceSmartCardsExample
> = wb(FullPageWithConfluenceSmartCardsExample);
export const FullPageWithXExtensions: WorkbenchExample<typeof FullPageWithXExtensionsExample> = wb(
	FullPageWithXExtensionsExample,
);
export const FullPage: WorkbenchExample<typeof FullPageExample> = wb(FullPageExample);
export const LibraComposableEditor: WorkbenchExample<typeof LibraComposableEditorExample> = wb(
	LibraComposableEditorExample,
);
export const LibraConfluenceFullPageEditor: WorkbenchExample<
	typeof LibraConfluenceFullPageEditorExample
> = wb(LibraConfluenceFullPageEditorExample);
export const Libra: WorkbenchExample<typeof LibraExample> = wb(LibraExample);
export const Testing: WorkbenchExample<typeof TestingExample> = wb(TestingExample);
export const EditorCommentInModal: WorkbenchExample<typeof EditorCommentInModalExample> = wb(
	EditorCommentInModalExample,
);
export const RendererToEditorInitialFocus: WorkbenchExample<
	typeof RendererToEditorInitialFocusExample
> = wb(RendererToEditorInitialFocusExample);
