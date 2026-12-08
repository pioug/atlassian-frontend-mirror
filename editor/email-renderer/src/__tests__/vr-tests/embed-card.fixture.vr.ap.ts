import type { ComponentType } from 'react';

import { p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const EmbedCard: ComponentType = emailComponent({
	type: 'doc',
	version: 1,
	content: [
		p('Above the card'),
		{ type: 'embedCard', attrs: { url: 'https://example.com/embed', layout: 'center' } },
	],
});
