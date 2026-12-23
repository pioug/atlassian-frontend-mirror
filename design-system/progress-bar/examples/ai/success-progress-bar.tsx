import React from 'react';

import { SuccessProgressBar } from '@atlaskit/progress-bar/success-progress-bar';

const Examples = (): React.JSX.Element => (
	<>
		<SuccessProgressBar ariaLabel="Import documents" value={1.0} />
		<SuccessProgressBar ariaLabel="Index documents" value={0.9} />
	</>
);
export default Examples;
