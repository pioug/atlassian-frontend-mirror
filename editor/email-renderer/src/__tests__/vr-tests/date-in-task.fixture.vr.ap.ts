import type { ComponentType } from 'react';

import { date, doc, taskItem, taskList, text } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

// 19 December 2018, UTC. The date is in the past, so the open task shows it as overdue.
const timestamp = '1545220800000';

export const DatesInTasks: ComponentType = emailComponent(
	doc(
		taskList({ localId: 'list' })(
			taskItem({ localId: 'open', state: 'TODO' })(text('Overdue '), date({ timestamp })),
			taskItem({ localId: 'done', state: 'DONE' })(text('Finished '), date({ timestamp })),
		),
	),
);
