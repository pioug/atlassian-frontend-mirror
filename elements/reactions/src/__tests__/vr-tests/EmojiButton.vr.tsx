import { snapshot } from '@af/visual-regression';

import { EmojiButtonStates } from './EmojiButton.fixtures.vr.ap';

snapshot(EmojiButtonStates, {
	states: [
		{
			state: 'hovered',
			selector: { byRole: 'button', options: { name: 'React with :thumbsup: emoji' } },
		},
	],
});
