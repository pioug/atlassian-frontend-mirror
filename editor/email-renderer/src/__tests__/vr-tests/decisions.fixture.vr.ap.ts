import type { ComponentType } from 'react';

import { decisionItem, decisionList, doc, text } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Decisions: ComponentType = emailComponent(
	doc(
		decisionList({ localId: 'decisions' })(
			decisionItem({ localId: 'first', state: 'DECIDED' })(text('We decided')),
			decisionItem({ localId: 'second', state: 'DECIDED' })(text('We decided again')),
		),
	),
);
