import React from 'react';

import Link from '@atlaskit/link/link';
import VisuallyHidden from '@atlaskit/visually-hidden/visually-hidden';

export default function LinkContextExample(): React.JSX.Element {
	return (
		<ul>
			<li>
				Buttons:{' '}
				<Link href="https://atlassian.design/components/button/">
					Learn more<VisuallyHidden> about buttons</VisuallyHidden>
				</Link>
			</li>
			<li>
				Links:{' '}
				<Link href="https://atlassian.design/components/link">
					Learn more<VisuallyHidden> about links</VisuallyHidden>
				</Link>
			</li>
		</ul>
	);
}
