import React from 'react';

import AlignImageCenterIcon from '@atlaskit/icon/core/align-image-center';
import AlignImageLeftIcon from '@atlaskit/icon/core/align-image-left';

import type { AlignmentOptions } from '../../../types';

/**
 * The legacy icon renderers hardcode a label. This icon is decorative: the item text names it.
 */
export const AlignmentIcon = ({ value }: { value: AlignmentOptions }): React.JSX.Element => {
	const Icon = value === 'center' ? AlignImageCenterIcon : AlignImageLeftIcon;
	return <Icon color="currentColor" spacing="spacious" label="" />;
};
