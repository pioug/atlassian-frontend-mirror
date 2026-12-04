import React, { useCallback } from 'react';

import { Pressable } from '@atlaskit/primitives/compiled/pressable';
import { openChatLinkDraft } from '@atlaskit/rovo-triggers/chat-link-draft';

// The button URL an in-product message is configured with. Only its Chat params are read.
const BUTTON_URL =
	'/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatSurface=mini-modal&rovoChatPrompt=Summarize%20the%20pages%20I%20worked%20on%20this%20week';

export default function OpenChatLinkDraftExample(): React.JSX.Element {
	const handleClick = useCallback(() => {
		// 'opened' when Chat took the draft in place, 'navigated' when the page is loading the link.
		// 'blocked' when the page's address already carries Chat state, such as a Space or a
		// conversation, and nothing claimed the launch: loading a link would discard that state, so
		// the button does nothing.
		if (openChatLinkDraft({ url: BUTTON_URL }) === 'rejected') {
			// The URL is not a chat link with a prompt, or the rollout is off. Nothing happened, so
			// the button does what it did before the helper: load its own URL.
			window.location.assign(BUTTON_URL);
		}
	}, []);

	return <Pressable onClick={handleClick}>Ask Rovo</Pressable>;
}
