import type { ComponentType } from 'react';

import { alignment, doc, heading, p, text } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Alignment: ComponentType = emailComponent(
	doc(
		p('Start aligned text'),
		alignment({ align: 'center' })(p('Centred text')),
		alignment({ align: 'end' })(p('End aligned text')),
		alignment({ align: 'center' })(heading({ level: 2 })(text('Centred heading'))),
	),
);
