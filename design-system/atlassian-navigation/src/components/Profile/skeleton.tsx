import React from 'react';

import { IconButtonSkeleton } from '../IconButton/skeleton';

// Not exported to consumers, only used in NavigationSkeleton
export const ProfileSkeleton = (): React.JSX.Element => (
	<IconButtonSkeleton marginLeft={6} marginRight={6} size={26} />
);
