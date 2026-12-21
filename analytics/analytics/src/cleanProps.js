/*
cleanProps removes props added by the withAnalytics HOC from an object
*/

if (process.env.NODE_ENV !== 'production' && !process.env.CI) {
	// eslint-disable-next-line no-console
	console.warn(
		'The @atlaskit/analytics package has been deprecated. Please use the @atlaskit/analytics-next package instead.',
	);
}

/**
 * @deprecated Please use @atlaskit/analytics-next instead
 */
function cleanProps(props) {
	const {
		analyticsId,
		analyticsData,
		delegateAnalyticsEvent,
		fireAnalyticsEvent,
		firePrivateAnalyticsEvent,
		getParentAnalyticsData,
		...cleanedProps
	} = props;
	return cleanedProps;
}

export default cleanProps;
