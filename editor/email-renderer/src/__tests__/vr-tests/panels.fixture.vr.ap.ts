import type { ComponentType } from 'react';

import { p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Panels: ComponentType = emailComponent({
	type: 'doc',
	version: 1,
	content: ['info', 'note', 'success', 'warning', 'error'].map((panelType) => ({
		type: 'panel',
		attrs: { panelType },
		content: [p(`Text of the ${panelType} panel`)],
	})),
});
