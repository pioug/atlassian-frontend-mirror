/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useState } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { Label } from '@atlaskit/form/label/default';
import Range from '@atlaskit/range/range';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';

const styles = cssMap({
	root: {
		paddingBlockStart: token('space.500'),
	},
});

function WithTooltip(): React.JSX.Element {
	const [value, setValue] = useState(50);

	return (
		<div css={styles.root}>
			<Label htmlFor="range-tooltip">With tooltip</Label>
			<Tooltip position="top" content={value}>
				<Range id="range-tooltip" step={1} value={value} onChange={(value) => setValue(value)} />
			</Tooltip>
		</div>
	);
}

export default WithTooltip;
