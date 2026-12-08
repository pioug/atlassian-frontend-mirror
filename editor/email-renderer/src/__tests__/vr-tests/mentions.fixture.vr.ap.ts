import type { ComponentType } from 'react';

import { doc, mention, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Mentions: ComponentType = emailComponent(
	doc(
		p('Hello ', mention({ id: 'user-1', text: '@Jane Doe' })),
		p(mention({ id: 'all', text: '@everyone' })),
		p(mention({ id: 'user-2', text: '' })),
	),
);
