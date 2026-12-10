import React from 'react';

import { cssMap } from '@atlaskit/css';
import DatePicker from '@atlaskit/datetime-picker/date-picker';
import { Label } from '@atlaskit/form/label/default';
import { Box } from '@atlaskit/primitives/compiled/box';

const styles = cssMap({
	row: { display: 'flex', justifyContent: 'center' },
	field: { width: '175px' },
});

/**
 * An open date picker in a field narrower than its calendar, with room on both
 * sides. The calendar starts at the field's start edge.
 */
export default (): React.JSX.Element => (
	<Box xcss={styles.row}>
		<Box xcss={styles.field}>
			<Label htmlFor="narrow-with-room">Due date</Label>
			<DatePicker id="narrow-with-room" defaultValue="2018-03-01" defaultIsOpen />
		</Box>
	</Box>
);
