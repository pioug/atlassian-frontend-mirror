import type { ComponentType } from 'react';

import { doc, heading, link, p, strong } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Links: ComponentType = emailComponent(
	doc(
		p('Go to ', link({ href: 'https://www.atlassian.com/' })('Atlassian')),
		p(strong(link({ href: 'https://example.com/bold' })('Bold link'))),
		heading({ level: 2 })(link({ href: 'https://example.com/heading' })('Heading link')),
	),
);
