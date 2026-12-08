import type { ComponentType } from 'react';

import { doc, listItem, orderedList, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const OrderedList: ComponentType = emailComponent(
	doc(
		orderedList({ order: 3 })(
			listItem([p('Third')]),
			listItem([p('Fourth'), orderedList({ order: 1 })(listItem([p('Nested number')]))]),
		),
	),
);
