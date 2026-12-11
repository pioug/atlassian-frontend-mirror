import React from 'react';

import Button from '@atlaskit/button/default/button';
import AnimatedIconTrigger from '@atlaskit/icon/animated-icon-trigger';
import MagicWandIcon from '@atlaskit/icon/animated/magic-wand';

// Every animated icon is used the same way: swap the import for another `@atlaskit/icon/animated/*` icon.
const _default_1: React.JSX.Element[] = [
	<AnimatedIconTrigger>
		<Button iconBefore={(iconProps) => <MagicWandIcon {...iconProps} />}>Suggest edits</Button>
	</AnimatedIconTrigger>,
];
export default _default_1;
