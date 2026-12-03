import React, { type ComponentType } from 'react';

import Loadable from 'react-loadable';

import { ACTION_SUBJECT } from '@atlaskit/editor-common/analytics/types/enums';
import { ErrorBoundary } from '@atlaskit/editor-common/error-boundary';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { PublicProps } from './ConfigPanelFieldsLoader';
import LoadingState from './LoadingState';

const renderError = (error: Error) => <LoadingState error={error} />;

const loadConfigPanel = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-core-config-panel" */
		'./ConfigPanelFieldsLoader'
	).then((module) => module.default);

const loadConfigPanelModule = () =>
	import(
		/* webpackChunkName: "@atlaskit-internal_editor-core-config-panel" */
		'./ConfigPanelFieldsLoader'
	);
const ConfigPanelLazy = React.lazy(loadConfigPanelModule);
const ConfigPanelLoadable = Loadable<PublicProps, never>({
	loader: loadConfigPanel,
	loading: LoadingState,
});

const _default_1: ComponentType<PublicProps> & { preload: () => unknown } = (props) =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration') ? (
		<ErrorBoundary
			component={ACTION_SUBJECT.EDITOR}
			dispatchAnalyticsEvent={props.api?.analytics?.actions.fireAnalyticsEvent}
			fallbackComponent={renderError}
		>
			<React.Suspense fallback={<LoadingState />}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading */}
				<ConfigPanelLazy {...props} />
			</React.Suspense>
		</ErrorBoundary>
	) : (
		// eslint-disable-next-line react/jsx-props-no-spreading
		<ConfigPanelLoadable {...props} />
	);

_default_1.preload = () =>
	isExperimentEnabled('platform_editor_loosely_lazy_migration')
		? loadConfigPanelModule()
				.then((module) => module.default)
				.catch(() => {})
		: ConfigPanelLoadable.preload();

export default _default_1;
