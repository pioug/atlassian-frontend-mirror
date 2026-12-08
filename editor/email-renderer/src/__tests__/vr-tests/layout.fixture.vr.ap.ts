import type { ComponentType } from 'react';

import { doc, layoutColumn, layoutSection, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Layouts: ComponentType = emailComponent(
	doc(
		p('Before the layout'),
		layoutSection()([
			layoutColumn({ width: 50 })([p('First column')]),
			layoutColumn({ width: 50 })([p('Second column')]),
		]),
		p('After the layout'),
	),
);
