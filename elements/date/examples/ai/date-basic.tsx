import React from 'react';

import { Date } from '@atlaskit/date/date';

export default function ReleaseDate(): React.JSX.Element {
	return (
		<p>
			Release date: <Date value={new globalThis.Date(2026, 9, 14).getTime()} />
		</p>
	);
}
