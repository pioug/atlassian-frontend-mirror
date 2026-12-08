import type { ComponentType } from 'react';

import { p, table, tableCell, tableRow } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const NumberedTable: ComponentType = emailComponent({
	type: 'doc',
	version: 1,
	content: [
		{
			...table(
				tableRow([tableCell()(p('First numbered row'))]),
				tableRow([tableCell()(p('Second numbered row'))]),
			),
			attrs: { isNumberColumnEnabled: true },
		},
	],
});
