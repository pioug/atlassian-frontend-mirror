import type { ComponentType } from 'react';

import { doc, emoji, p } from '@atlaskit/adf-utils/builders';

import { emailComponent } from './email-component.vr.ap';

export const Emoji: ComponentType = emailComponent(
	doc(
		p('Standard emoji ', emoji({ shortName: ':grin:', id: '1f601', text: '\u{1F601}' })),
		p('Short name only ', emoji({ shortName: ':custom:', id: 'custom-1' })),
	),
);
