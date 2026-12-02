import React from 'react';

import { NavigationSkeleton } from '@atlaskit/atlassian-navigation/skeleton-base';

const InteractiveSkeletonExample = (): React.JSX.Element => {
	return (
		<NavigationSkeleton primaryItemsCount={2} secondaryItemsCount={1} shouldShowSearch={true} />
	);
};

export default InteractiveSkeletonExample;
