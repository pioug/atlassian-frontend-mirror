import React from 'react';

import { Date } from '@atlaskit/date/date';

export default function TaskDueDate(): React.JSX.Element {
	return (
		<p>
			Past due since:{' '}
			<Date value={new globalThis.Date(2025, 9, 14).getTime()} format="d MMM yyyy" color="red" />
		</p>
	);
}
