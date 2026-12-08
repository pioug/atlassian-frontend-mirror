import type { ComponentType } from 'react';

import { doc, p, table, tableCell, tableHeader, tableRow } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Tables: ComponentType = emailComponent(
	doc(
		table(
			tableRow([tableHeader()(p('Name')), tableHeader()(p('Role'))]),
			tableRow([tableCell()(p('Ada')), tableCell({ background: '#deebff' })(p('Blue cell'))]),
			tableRow([tableCell({ colspan: 2 })(p('Merged cell'))]),
		),
	),
);
