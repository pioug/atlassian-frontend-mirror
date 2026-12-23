import React from 'react';

import { TransparentProgressBar } from '@atlaskit/progress-bar/transparent-progress-bar';

const Examples = (): React.JSX.Element => (
	<>
		<TransparentProgressBar ariaLabel="Upload report" value={0.6} />
		<TransparentProgressBar ariaLabel="Process report" value={0.3} />
	</>
);
export default Examples;
