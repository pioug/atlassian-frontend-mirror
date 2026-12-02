import React from 'react';

import Spinner from '@atlaskit/spinner/spinner';

import { ICON_SIZE_THRESOLD } from './constants';
import { Frame } from './frame';

type Props = {
	/** Container height */
	height?: number;
	testId?: string;
	title?: string;
};

export const InlineImageCardLoadingView = ({
	testId = 'media-inline-image-card-loading-view',
	height = ICON_SIZE_THRESOLD,
}: Props): React.JSX.Element => {
	return (
		<Frame testId={testId}>
			<Spinner
				size={height > ICON_SIZE_THRESOLD ? 'medium' : 'small'}
				interactionName="media-inline-spinner"
			/>
		</Frame>
	);
};
