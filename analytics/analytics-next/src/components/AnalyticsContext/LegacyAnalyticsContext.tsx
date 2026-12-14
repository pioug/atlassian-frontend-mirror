import React, { Component } from 'react';

// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import PropTypes from 'prop-types';

import {
	default as AnalyticsReactContext,
	type AnalyticsReactContextInterface,
} from '@atlaskit/analytics-next-stable-react-context';

const ContextTypes = {
	getAtlaskitAnalyticsContext: PropTypes.func,
	getAtlaskitAnalyticsEventHandlers: PropTypes.func,
};

interface Props {
	/** Children! */
	children: React.ReactNode;
	/** Arbitrary data. Any events created below this component in the tree will
	 * have this added as an item in their context array. */
	data: Object;
}

const noop = () => [];

// eslint-disable-next-line @repo/internal/react/no-class-components
class AnalyticsContext extends Component<Props, AnalyticsReactContextInterface> {
	context: any;
	// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
	static contextTypes: {
		getAtlaskitAnalyticsContext: PropTypes.Requireable<(...args: any[]) => any>;
		getAtlaskitAnalyticsEventHandlers: PropTypes.Requireable<(...args: any[]) => any>;
	} = ContextTypes;
	// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
	static childContextTypes: {
		getAtlaskitAnalyticsContext: PropTypes.Requireable<(...args: any[]) => any>;
		getAtlaskitAnalyticsEventHandlers: PropTypes.Requireable<(...args: any[]) => any>;
	} = ContextTypes;

	contextValue: AnalyticsReactContextInterface;

	constructor(props: Props) {
		super(props);

		this.contextValue = {
			getAtlaskitAnalyticsContext: this.getAnalyticsContext,
			getAtlaskitAnalyticsEventHandlers: this.getAnalyticsEventHandlers,
		};
	}

	// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
	getChildContext = (): {
		getAtlaskitAnalyticsContext: () => any[];
	} => ({
		getAtlaskitAnalyticsContext: this.getAnalyticsContext,
	});

	getAnalyticsContext = (): any[] => {
		const { data } = this.props;
		const { getAtlaskitAnalyticsContext = noop } = this.context;
		return [...getAtlaskitAnalyticsContext(), data];
	};

	getAnalyticsEventHandlers = (): any => {
		const { getAtlaskitAnalyticsEventHandlers = noop } = this.context;
		return getAtlaskitAnalyticsEventHandlers();
	};

	render(): React.JSX.Element {
		const { children } = this.props;

		return (
			<AnalyticsReactContext.Provider value={this.contextValue}>
				{children}
			</AnalyticsReactContext.Provider>
		);
	}
}

export default AnalyticsContext;
