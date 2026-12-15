import React, { useCallback, useState } from 'react';

import { Box } from '@atlaskit/primitives/compiled/box';
import { Pressable } from '@atlaskit/primitives/compiled/pressable';
import { Subscriber, usePublish } from '@atlaskit/rovo-triggers/main';
import { Topics, type Payload } from '@atlaskit/rovo-triggers/types';

export default function SubscriberExample(): React.JSX.Element {
	const [count, setCount] = useState(0);
	// This topic keeps the example off the live Chat bus; open-tools events are never replayed.
	const publish = usePublish(Topics.AGENT_EDITOR);
	const handleEvent = useCallback((payload: Payload) => {
		if (payload.type === 'agent-editor-open-tools' && payload.source === 'subscriber-example') {
			setCount((received) => received + 1);
		}
	}, []);

	return (
		<>
			<Subscriber topic={Topics.AGENT_EDITOR} onEvent={handleEvent} />
			<Pressable
				onClick={() =>
					publish({
						type: 'agent-editor-open-tools',
						source: 'subscriber-example',
						openChat: false,
						data: { agentId: 'example-agent', cloudId: 'example-cloud' },
					})
				}
			>
				Publish example event
			</Pressable>
			<Box role="status">Events received: {count}</Box>
		</>
	);
}
