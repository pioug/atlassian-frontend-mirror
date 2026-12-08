import type { ComponentType } from 'react';

import { p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Statuses: ComponentType = emailComponent({
	type: 'doc',
	version: 1,
	content: ['neutral', 'blue', 'red', 'yellow', 'green', 'purple'].map((color) =>
		p(
			'Before ',
			{ type: 'status', attrs: { text: `${color} status`, color, localId: color } },
			' after',
		),
	),
});
