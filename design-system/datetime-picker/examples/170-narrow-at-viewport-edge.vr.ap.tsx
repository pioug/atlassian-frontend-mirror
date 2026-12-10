import React from 'react';

import { cssMap } from '@atlaskit/css';
import DatePicker from '@atlaskit/datetime-picker/date-picker';
import { Label } from '@atlaskit/form/label/default';
import { Box } from '@atlaskit/primitives/compiled/box';

const styles = cssMap({
	row: { display: 'flex', justifyContent: 'flex-end' },
	field: { width: '175px' },
});

/**
 * An open date picker in a field narrower than its calendar, at the right edge
 * of the viewport. The calendar must stay on screen.
 */
export default (): React.JSX.Element => (
	<Box xcss={styles.row}>
		<Box xcss={styles.field}>
			<Label htmlFor="narrow-at-viewport-edge">Due date</Label>
			<DatePicker id="narrow-at-viewport-edge" defaultValue="2018-03-01" defaultIsOpen />
		</Box>
	</Box>
);
