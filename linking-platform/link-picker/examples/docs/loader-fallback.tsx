import React, { useId } from 'react';

import { LoaderFallback } from '@atlaskit/link-picker/loader-fallback';

export default function LoaderFallbackExample(): React.JSX.Element {
	const headingId = useId();
	return (
		<section aria-labelledby={headingId} aria-busy="true">
			<h2 id={headingId}>Loading link sources</h2>
			<p role="status">Searching available link sources…</p>
			<LoaderFallback isLoadingPlugins />
		</section>
	);
}
