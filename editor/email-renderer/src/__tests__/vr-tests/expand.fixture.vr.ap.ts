import type { ComponentType } from 'react';

import { doc, expand, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Expands: ComponentType = emailComponent(
	doc(
		expand({ title: 'Details' })(p('Expand body')),
		expand({ title: '' })(p('Body of an expand with no title')),
	),
);
