import type { ComponentType } from 'react';

import { doc, indentation, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Indentation: ComponentType = emailComponent(
	doc(
		p('Not indented'),
		indentation({ level: 1 })(p('Indentation level one')),
		indentation({ level: 2 })(p('Indentation level two')),
	),
);
