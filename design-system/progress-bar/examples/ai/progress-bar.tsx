import React from 'react';

import ProgressBar from '@atlaskit/progress-bar/progress-bar';

const Examples = (): React.JSX.Element => (
	<>
		<ProgressBar ariaLabel="Upload attachment" value={0.5} />
		<ProgressBar ariaLabel="Process attachment" value={1} appearance="success" />
	</>
);
export default Examples;
