import type { ComponentType } from 'react';

import { doc, heading, p, text } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Headings: ComponentType = emailComponent(
	doc(
		heading({ level: 1 })(text('Heading 1')),
		heading({ level: 2 })(text('Heading 2')),
		heading({ level: 3 })(text('Heading 3')),
		heading({ level: 4 })(text('Heading 4')),
		heading({ level: 5 })(text('Heading 5')),
		heading({ level: 6 })(text('Heading 6')),
		p('Paragraph after the headings'),
	),
);
