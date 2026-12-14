// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import PropTypes from 'prop-types';

export const ContextTypes: {
	getParentAnalyticsData: PropTypes.Requireable<(...args: any[]) => any>;
	onAnalyticsEvent: PropTypes.Requireable<(...args: any[]) => any>;
} = {
	onAnalyticsEvent: PropTypes.func,
	getParentAnalyticsData: PropTypes.func,
};
