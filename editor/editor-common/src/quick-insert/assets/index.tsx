/* eslint-disable @atlaskit/volt-strict-mode/no-multiple-exports */

import React from 'react';

import Loadable from 'react-loadable';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import { ACTION_SUBJECT } from '../../analytics/types/enums';
import type { HeadingLevels, IconProps } from '../../types';
import { ErrorBoundary } from '../../ui/ErrorBoundary';

type IconModule = { default: React.ComponentType<React.PropsWithChildren<IconProps>> };

type PreloadableComponent<Props extends object> = React.ComponentType<Props> & {
	preload: () => unknown;
};

const loadIconAction = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-action" */ './action').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconActionModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-action" */ './action');
const IconActionLazy = React.lazy(loadIconActionModule);

const IconActionLoadable = Loadable({ loader: loadIconAction, loading: () => null });
export const IconAction: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconActionLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconActionLoadable {...props} />
	);
IconAction.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconActionLoadable.preload();

const loadIconCode = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-code" */ './code').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconCodeModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-code" */ './code');
const IconCodeLazy = React.lazy(loadIconCodeModule);

const IconCodeLoadable = Loadable({ loader: loadIconCode, loading: () => null });
export const IconCode: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconCodeLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconCodeLoadable {...props} />
	);
IconCode.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconCodeLoadable.preload();

const loadIconDate = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-date" */ './date').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconDateModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-date" */ './date');
const IconDateLazy = React.lazy(loadIconDateModule);

const IconDateLoadable = Loadable({ loader: loadIconDate, loading: () => null });
export const IconDate: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconDateLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconDateLoadable {...props} />
	);
IconDate.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconDateLoadable.preload();

const loadIconDecision = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-decision" */ './decision').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconDecisionModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-decision" */ './decision');
const IconDecisionLazy = React.lazy(loadIconDecisionModule);

const IconDecisionLoadable = Loadable({ loader: loadIconDecision, loading: () => null });
export const IconDecision: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconDecisionLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconDecisionLoadable {...props} />
	);
IconDecision.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconDecisionLoadable.preload();

const loadIconDivider = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-divider" */ './divider').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconDividerModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-divider" */ './divider');
const IconDividerLazy = React.lazy(loadIconDividerModule);

const IconDividerLoadable = Loadable({ loader: loadIconDivider, loading: () => null });
export const IconDivider: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconDividerLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconDividerLoadable {...props} />
	);
IconDivider.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconDividerLoadable.preload();

const loadIconEmoji = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-emoji" */ './emoji').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconEmojiModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-emoji" */ './emoji');
const IconEmojiLazy = React.lazy(loadIconEmojiModule);

const IconEmojiLoadable = Loadable({ loader: loadIconEmoji, loading: () => null });
export const IconEmoji: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconEmojiLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconEmojiLoadable {...props} />
	);
IconEmoji.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconEmojiLoadable.preload();

const loadIconImages = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-images" */ './images').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconImagesModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-images" */ './images');
const IconImagesLazy = React.lazy(loadIconImagesModule);

const IconImagesLoadable = Loadable({ loader: loadIconImages, loading: () => null });
export const IconImages: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconImagesLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconImagesLoadable {...props} />
	);
IconImages.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconImagesLoadable.preload();

const loadIconLayout = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-layout" */ './layout').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconLayoutModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-layout" */ './layout');
const IconLayoutLazy = React.lazy(loadIconLayoutModule);

const IconLayoutLoadable = Loadable({ loader: loadIconLayout, loading: () => null });
export const IconLayout: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconLayoutLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconLayoutLoadable {...props} />
	);
IconLayout.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconLayoutLoadable.preload();

const loadIconLink = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-link" */ './link').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconLinkModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-link" */ './link');
const IconLinkLazy = React.lazy(loadIconLinkModule);

const IconLinkLoadable = Loadable({ loader: loadIconLink, loading: () => null });
export const IconLink: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconLinkLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconLinkLoadable {...props} />
	);
IconLink.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconLinkLoadable.preload();

const loadIconListNumber = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-list-number" */ './list-number').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconListNumberModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-list-number" */ './list-number');
const IconListNumberLazy = React.lazy(loadIconListNumberModule);

const IconListNumberLoadable = Loadable({ loader: loadIconListNumber, loading: () => null });
export const IconListNumber: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconListNumberLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconListNumberLoadable {...props} />
	);
IconListNumber.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconListNumberLoadable.preload();

const loadIconList = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-list" */ './list').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconListModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-list" */ './list');
const IconListLazy = React.lazy(loadIconListModule);

const IconListLoadable = Loadable({ loader: loadIconList, loading: () => null });
export const IconList: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconListLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconListLoadable {...props} />
	);
IconList.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconListLoadable.preload();

const loadIconMention = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-mention" */ './mention').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconMentionModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-mention" */ './mention');
const IconMentionLazy = React.lazy(loadIconMentionModule);

const IconMentionLoadable = Loadable({ loader: loadIconMention, loading: () => null });
export const IconMention: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconMentionLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconMentionLoadable {...props} />
	);
IconMention.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconMentionLoadable.preload();

const loadIconPanelError = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-panel-error" */ './panel-error').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconPanelErrorModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-panel-error" */ './panel-error');
const IconPanelErrorLazy = React.lazy(loadIconPanelErrorModule);

const IconPanelErrorLoadable = Loadable({ loader: loadIconPanelError, loading: () => null });
export const IconPanelError: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconPanelErrorLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconPanelErrorLoadable {...props} />
	);
IconPanelError.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconPanelErrorLoadable.preload();

const loadIconPanelNote = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-panel-note" */ './panel-note').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconPanelNoteModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-panel-note" */ './panel-note');
const IconPanelNoteLazy = React.lazy(loadIconPanelNoteModule);

const IconPanelNoteLoadable = Loadable({ loader: loadIconPanelNote, loading: () => null });
export const IconPanelNote: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconPanelNoteLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconPanelNoteLoadable {...props} />
	);
IconPanelNote.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconPanelNoteLoadable.preload();

const loadIconPanelSuccess = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-panel-success" */ './panel-success'
	).then((module) => module.default) as Promise<
		React.ComponentType<React.PropsWithChildren<IconProps>>
	>;
const loadIconPanelSuccessModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-panel-success" */ './panel-success');
const IconPanelSuccessLazy = React.lazy(loadIconPanelSuccessModule);

const IconPanelSuccessLoadable = Loadable({ loader: loadIconPanelSuccess, loading: () => null });
export const IconPanelSuccess: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconPanelSuccessLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconPanelSuccessLoadable {...props} />
	);
IconPanelSuccess.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconPanelSuccessLoadable.preload();

const loadIconPanelWarning = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-panel-warning" */ './panel-warning'
	).then((module) => module.default) as Promise<
		React.ComponentType<React.PropsWithChildren<IconProps>>
	>;
const loadIconPanelWarningModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-panel-warning" */ './panel-warning');
const IconPanelWarningLazy = React.lazy(loadIconPanelWarningModule);

const IconPanelWarningLoadable = Loadable({ loader: loadIconPanelWarning, loading: () => null });
export const IconPanelWarning: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconPanelWarningLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconPanelWarningLoadable {...props} />
	);
IconPanelWarning.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconPanelWarningLoadable.preload();

const loadIconPanel = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-panel" */ './panel').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconPanelModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-panel" */ './panel');
const IconPanelLazy = React.lazy(loadIconPanelModule);

const IconPanelLoadable = Loadable({ loader: loadIconPanel, loading: () => null });
export const IconPanel: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconPanelLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconPanelLoadable {...props} />
	);
IconPanel.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconPanelLoadable.preload();

const loadIconQuote = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-quote" */ './quote').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconQuoteModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-quote" */ './quote');
const IconQuoteLazy = React.lazy(loadIconQuoteModule);

const IconQuoteLoadable = Loadable({ loader: loadIconQuote, loading: () => null });
export const IconQuote: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconQuoteLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconQuoteLoadable {...props} />
	);
IconQuote.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconQuoteLoadable.preload();

const loadIconStatus = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-status" */ './status').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconStatusModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-status" */ './status');
const IconStatusLazy = React.lazy(loadIconStatusModule);

const IconStatusLoadable = Loadable({ loader: loadIconStatus, loading: () => null });
export const IconStatus: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconStatusLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconStatusLoadable {...props} />
	);
IconStatus.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconStatusLoadable.preload();

const loadIconOneColumnLayout = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-one-column-layout" */ './one-column-layout'
	).then((module) => module.default) as Promise<
		React.ComponentType<React.PropsWithChildren<IconProps>>
	>;
const loadIconOneColumnLayoutModule = (): Promise<IconModule> =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-one-column-layout" */ './one-column-layout'
	);
const IconOneColumnLayoutLazy = React.lazy(loadIconOneColumnLayoutModule);

const IconOneColumnLayoutLoadable = Loadable({
	loader: loadIconOneColumnLayout,
	loading: () => null,
});
export const IconOneColumnLayout: PreloadableComponent<React.PropsWithChildren<IconProps>> = (
	props,
) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconOneColumnLayoutLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconOneColumnLayoutLoadable {...props} />
	);
IconOneColumnLayout.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconOneColumnLayoutLoadable.preload();

const loadIconTwoColumnLayout = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-two-column-layout" */ './two-column-layout'
	).then((module) => module.default) as Promise<
		React.ComponentType<React.PropsWithChildren<IconProps>>
	>;
const loadIconTwoColumnLayoutModule = (): Promise<IconModule> =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-two-column-layout" */ './two-column-layout'
	);
const IconTwoColumnLayoutLazy = React.lazy(loadIconTwoColumnLayoutModule);

const IconTwoColumnLayoutLoadable = Loadable({
	loader: loadIconTwoColumnLayout,
	loading: () => null,
});
export const IconTwoColumnLayout: PreloadableComponent<React.PropsWithChildren<IconProps>> = (
	props,
) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconTwoColumnLayoutLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconTwoColumnLayoutLoadable {...props} />
	);
IconTwoColumnLayout.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconTwoColumnLayoutLoadable.preload();

const loadIconThreeColumnLayout = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-three-column-layout" */ './three-column-layout'
	).then((module) => module.default) as Promise<
		React.ComponentType<React.PropsWithChildren<IconProps>>
	>;
const loadIconThreeColumnLayoutModule = (): Promise<IconModule> =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-three-column-layout" */ './three-column-layout'
	);
const IconThreeColumnLayoutLazy = React.lazy(loadIconThreeColumnLayoutModule);

const IconThreeColumnLayoutLoadable = Loadable({
	loader: loadIconThreeColumnLayout,
	loading: () => null,
});
export const IconThreeColumnLayout: PreloadableComponent<React.PropsWithChildren<IconProps>> = (
	props,
) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconThreeColumnLayoutLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconThreeColumnLayoutLoadable {...props} />
	);
IconThreeColumnLayout.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconThreeColumnLayoutLoadable.preload();

const loadIconFourColumnLayout = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-four-column-layout" */ './four-column-layout'
	).then((module) => module.default) as Promise<
		React.ComponentType<React.PropsWithChildren<IconProps>>
	>;
const loadIconFourColumnLayoutModule = (): Promise<IconModule> =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-four-column-layout" */ './four-column-layout'
	);
const IconFourColumnLayoutLazy = React.lazy(loadIconFourColumnLayoutModule);

const IconFourColumnLayoutLoadable = Loadable({
	loader: loadIconFourColumnLayout,
	loading: () => null,
});
export const IconFourColumnLayout: PreloadableComponent<React.PropsWithChildren<IconProps>> = (
	props,
) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconFourColumnLayoutLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconFourColumnLayoutLoadable {...props} />
	);
IconFourColumnLayout.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconFourColumnLayoutLoadable.preload();

const loadIconFiveColumnLayout = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-five-column-layout" */ './five-column-layout'
	).then((module) => module.default) as Promise<
		React.ComponentType<React.PropsWithChildren<IconProps>>
	>;
const loadIconFiveColumnLayoutModule = (): Promise<IconModule> =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-five-column-layout" */ './five-column-layout'
	);
const IconFiveColumnLayoutLazy = React.lazy(loadIconFiveColumnLayoutModule);

const IconFiveColumnLayoutLoadable = Loadable({
	loader: loadIconFiveColumnLayout,
	loading: () => null,
});
export const IconFiveColumnLayout: PreloadableComponent<React.PropsWithChildren<IconProps>> = (
	props,
) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconFiveColumnLayoutLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconFiveColumnLayoutLoadable {...props} />
	);
IconFiveColumnLayout.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconFiveColumnLayoutLoadable.preload();

type HeadingProps = IconProps & {
	level: HeadingLevels;
};

function importHeading(level: HeadingLevels) {
	switch (level) {
		case 1:
			return import(
				/* webpackChunkName: "@atlaskit-internal_editor-icon-heading-1" */ `./heading1`
			);
		case 2:
			return import(
				/* webpackChunkName: "@atlaskit-internal_editor-icon-heading-2" */ `./heading2`
			);
		case 3:
			return import(
				/* webpackChunkName: "@atlaskit-internal_editor-icon-heading-3" */ `./heading3`
			);
		case 4:
			return import(
				/* webpackChunkName: "@atlaskit-internal_editor-icon-heading-4" */ `./heading4`
			);
		case 5:
			return import(
				/* webpackChunkName: "@atlaskit-internal_editor-icon-heading-5" */ `./heading5`
			);
		case 6:
		default:
			return import(
				/* webpackChunkName: "@atlaskit-internal_editor-icon-heading-6" */ `./heading6`
			);
	}
}

const loadHeading1 = (): Promise<{
	default: React.ComponentType<React.PropsWithChildren<IconProps>>;
}> => import(/* webpackChunkName: "@atlaskit-internal_editor-icon-heading-1" */ './heading1');
const Heading1Lazy = React.lazy(loadHeading1);
const loadHeading2 = (): Promise<{
	default: React.ComponentType<React.PropsWithChildren<IconProps>>;
}> => import(/* webpackChunkName: "@atlaskit-internal_editor-icon-heading-2" */ './heading2');
const Heading2Lazy = React.lazy(loadHeading2);
const loadHeading3 = (): Promise<{
	default: React.ComponentType<React.PropsWithChildren<IconProps>>;
}> => import(/* webpackChunkName: "@atlaskit-internal_editor-icon-heading-3" */ './heading3');
const Heading3Lazy = React.lazy(loadHeading3);
const loadHeading4 = (): Promise<{
	default: React.ComponentType<React.PropsWithChildren<IconProps>>;
}> => import(/* webpackChunkName: "@atlaskit-internal_editor-icon-heading-4" */ './heading4');
const Heading4Lazy = React.lazy(loadHeading4);
const loadHeading5 = (): Promise<{
	default: React.ComponentType<React.PropsWithChildren<IconProps>>;
}> => import(/* webpackChunkName: "@atlaskit-internal_editor-icon-heading-5" */ './heading5');
const Heading5Lazy = React.lazy(loadHeading5);
const loadHeading6 = (): Promise<{
	default: React.ComponentType<React.PropsWithChildren<IconProps>>;
}> => import(/* webpackChunkName: "@atlaskit-internal_editor-icon-heading-6" */ './heading6');
const Heading6Lazy = React.lazy(loadHeading6);
const headingIcons = {
	1: Heading1Lazy,
	2: Heading2Lazy,
	3: Heading3Lazy,
	4: Heading4Lazy,
	5: Heading5Lazy,
	6: Heading6Lazy,
};

export const IconHeading = ({
	level,
	label,
}: Pick<HeadingProps, 'level' | 'label'>): React.JSX.Element => {
	const loadIconHeading = () =>
		importHeading(level).then((module) => module.default) as Promise<
			React.ComponentType<React.PropsWithChildren<IconProps>>
		>;
	const IconHeadingLazy = headingIcons[level];

	const IconHeadingLoadable = Loadable({ loader: loadIconHeading, loading: () => null });

	return isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				<IconHeadingLazy label={label} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		<IconHeadingLoadable label={label} />
	);
};

const loadIconFeedback = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-feedback" */ './feedback').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconFeedbackModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-feedback" */ './feedback');
const IconFeedbackLazy = React.lazy(loadIconFeedbackModule);

const IconFeedbackLoadable = Loadable({ loader: loadIconFeedback, loading: () => null });
export const IconFeedback: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconFeedbackLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconFeedbackLoadable {...props} />
	);
IconFeedback.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconFeedbackLoadable.preload();

const loadIconExpand = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-expand" */ './expand').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconExpandModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-expand" */ './expand');
const IconExpandLazy = React.lazy(loadIconExpandModule);

const IconExpandLoadable = Loadable({ loader: loadIconExpand, loading: () => null });
export const IconExpand: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconExpandLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconExpandLoadable {...props} />
	);
IconExpand.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconExpandLoadable.preload();

const loadIconDatasourceJiraIssue = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-datasource-jira-issue" */ './datasource-jira-issue'
	).then((module) => module.default) as Promise<
		React.ComponentType<React.PropsWithChildren<IconProps>>
	>;
const loadIconDatasourceJiraIssueModule = (): Promise<IconModule> =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-datasource-jira-issue" */ './datasource-jira-issue'
	);
const IconDatasourceJiraIssueLazy = React.lazy(loadIconDatasourceJiraIssueModule);

const IconDatasourceJiraIssueLoadable = Loadable({
	loader: loadIconDatasourceJiraIssue,
	loading: () => null,
});
export const IconDatasourceJiraIssue: PreloadableComponent<React.PropsWithChildren<IconProps>> = (
	props,
) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconDatasourceJiraIssueLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconDatasourceJiraIssueLoadable {...props} />
	);
IconDatasourceJiraIssue.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconDatasourceJiraIssueLoadable.preload();

const loadIconDatasourceAssetsObjects = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-datasource-assets-objects" */ './datasource-assets-objects'
	).then((module) => module.default) as Promise<
		React.ComponentType<React.PropsWithChildren<IconProps>>
	>;
const loadIconDatasourceAssetsObjectsModule = (): Promise<IconModule> =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-datasource-assets-objects" */ './datasource-assets-objects'
	);
const IconDatasourceAssetsObjectsLazy = React.lazy(loadIconDatasourceAssetsObjectsModule);

const IconDatasourceAssetsObjectsLoadable = Loadable({
	loader: loadIconDatasourceAssetsObjects,
	loading: () => null,
});
export const IconDatasourceAssetsObjects: PreloadableComponent<
	React.PropsWithChildren<IconProps>
> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconDatasourceAssetsObjectsLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconDatasourceAssetsObjectsLoadable {...props} />
	);
IconDatasourceAssetsObjects.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconDatasourceAssetsObjectsLoadable.preload();

const loadIconDatasourceConfluenceSearch = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-datasource-confluence-search" */ './datasource-confluence-search'
	).then((module) => module.default) as Promise<
		React.ComponentType<React.PropsWithChildren<IconProps>>
	>;
const loadIconDatasourceConfluenceSearchModule = (): Promise<IconModule> =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-icon-datasource-confluence-search" */ './datasource-confluence-search'
	);
const IconDatasourceConfluenceSearchLazy = React.lazy(loadIconDatasourceConfluenceSearchModule);

const IconDatasourceConfluenceSearchLoadable = Loadable({
	loader: loadIconDatasourceConfluenceSearch,
	loading: () => null,
});
export const IconDatasourceConfluenceSearch: PreloadableComponent<
	React.PropsWithChildren<IconProps>
> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconDatasourceConfluenceSearchLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconDatasourceConfluenceSearchLoadable {...props} />
	);
IconDatasourceConfluenceSearch.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconDatasourceConfluenceSearchLoadable.preload();

const loadIconLoom = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-loom" */ './loom').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconLoomModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-loom" */ './loom');
const IconLoomLazy = React.lazy(loadIconLoomModule);

const IconLoomLoadable = Loadable({ loader: loadIconLoom, loading: () => null });
export const IconLoom: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconLoomLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconLoomLoadable {...props} />
	);
IconLoom.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconLoomLoadable.preload();

const loadIconSyncBlock = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-sync-block" */ './syncBlock').then(
		(module) => module.default,
	) as Promise<React.ComponentType<React.PropsWithChildren<IconProps>>>;
const loadIconSyncBlockModule = (): Promise<IconModule> =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-icon-sync-block" */ './syncBlock');
const IconSyncBlockLazy = React.lazy(loadIconSyncBlockModule);

const IconSyncBlockLoadable = Loadable({ loader: loadIconSyncBlock, loading: () => null });
export const IconSyncBlock: PreloadableComponent<React.PropsWithChildren<IconProps>> = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the lazy component */}
				<IconSyncBlockLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading -- pass icon props to the legacy component
		<IconSyncBlockLoadable {...props} />
	);
IconSyncBlock.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? undefined
		: IconSyncBlockLoadable.preload();
