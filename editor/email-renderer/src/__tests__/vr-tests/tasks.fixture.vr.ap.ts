import type { ComponentType } from 'react';

import { doc, taskItem, taskList, text } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Tasks: ComponentType = emailComponent(
	doc(
		taskList({ localId: 'list' })(
			taskItem({ localId: 'open', state: 'TODO' })(text('Open task')),
			taskItem({ localId: 'done', state: 'DONE' })(text('Done task')),
			taskList({ localId: 'nested' })(
				taskItem({ localId: 'child', state: 'TODO' })(text('Nested task')),
			),
		),
	),
);
