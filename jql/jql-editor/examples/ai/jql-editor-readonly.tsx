import React, { useId } from 'react';

import { IntlProvider } from 'react-intl';

import { JQLEditorReadOnly } from '@atlaskit/jql-editor/jql-editor-read-only';

export default function JqlEditorReadOnlyExample(): React.JSX.Element {
	const headingId = useId();
	return (
		<IntlProvider locale="en">
			<section aria-labelledby={headingId}>
				<h2 id={headingId}>Loading issue search</h2>
				<p>This read-only query is a temporary layout while the full editor loads.</p>
				<JQLEditorReadOnly query={'project = PAY AND status = Open'} />
			</section>
		</IntlProvider>
	);
}
