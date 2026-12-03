import React, { type ComponentType, type PropsWithChildren } from 'react';

import Loadable from 'react-loadable';

import { ACTION_SUBJECT } from '@atlaskit/editor-common/analytics/types/enums';
import { ErrorBoundary } from '@atlaskit/editor-common/error-boundary';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { HelpDialogProps } from './index';

const HelpDialogLoadable: ComponentType<PropsWithChildren<HelpDialogProps>> &
	Loadable.LoadableComponent = Loadable({
	loader: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_editor-core-helpdialog" */
			'./index'
		).then((mod) => mod.default) as Promise<
			React.ComponentType<React.PropsWithChildren<HelpDialogProps>>
		>,
	loading: () => null,
});

const loadHelpDialogModule = () =>
	import(/* webpackChunkName: "@atlaskit-internal_editor-core-helpdialog" */ './index');
const HelpDialogLazy = React.lazy(loadHelpDialogModule);

export const HelpDialogLoader: ComponentType<PropsWithChildren<HelpDialogProps>> & {
	preload: () => unknown;
} = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary
			component={ACTION_SUBJECT.EDITOR}
			dispatchAnalyticsEvent={props.pluginInjectionApi?.analytics?.actions.fireAnalyticsEvent}
			fallbackComponent={null}
		>
			<React.Suspense fallback={null}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading -- forward the loader props to the dialog */}
				<HelpDialogLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		/* eslint-disable-next-line react/jsx-props-no-spreading -- forward the loader props to the dialog */
		<HelpDialogLoadable {...props} />
	);

HelpDialogLoader.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? loadHelpDialogModule()
				.then((module) => module.default)
				.catch(() => {})
		: HelpDialogLoadable.preload();
