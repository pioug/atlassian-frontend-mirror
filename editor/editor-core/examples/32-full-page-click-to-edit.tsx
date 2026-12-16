import type { JSX } from 'react';

import { default as FullPageExample } from './5-full-page';

export default function Example(): JSX.Element {
	return FullPageExample({ clickToEdit: true });
}
