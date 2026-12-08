import type { ComponentType } from 'react';

import { doc, expand, nestedExpand, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const NestedExpand: ComponentType = emailComponent(
	doc(
		expand({ title: 'Outer' })(p('Outer body'), nestedExpand({ title: 'Inner' })(p('Inner body'))),
	),
);
