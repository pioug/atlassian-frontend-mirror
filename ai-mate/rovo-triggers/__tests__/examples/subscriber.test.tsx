import React from 'react';

import { Subscriber } from '@atlaskit/rovo-triggers/main';
import { Topics } from '@atlaskit/rovo-triggers/types';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';

import Example from '../../examples/subscriber';

it('counts each published event without sending a message to live Chat', async () => {
	const onChatMessage = jest.fn();
	render(
		<>
			<Subscriber
				topic={Topics.AI_MATE}
				filter={(payload) => payload.type === 'message-send'}
				onEvent={onChatMessage}
				flushQueueOnUnmount
			/>
			<Example />
		</>,
	);
	expect(screen.getByRole('status')).toHaveTextContent('Events received: 0');
	await userEvent.click(screen.getByRole('button', { name: 'Publish example event' }));
	expect(screen.getByRole('status')).toHaveTextContent('Events received: 1');
	await userEvent.click(screen.getByRole('button', { name: 'Publish example event' }));
	expect(screen.getByRole('status')).toHaveTextContent('Events received: 2');
	expect(onChatMessage).not.toHaveBeenCalled();
});

it('does not replay the example event to late subscribers', async () => {
	render(<Example />);
	await userEvent.click(screen.getByRole('button', { name: 'Publish example event' }));
	expect(screen.getByRole('status')).toHaveTextContent('Events received: 1');

	const onLateEvent = jest.fn();
	render(
		<>
			<Subscriber topic={Topics.AI_MATE} triggerLatest onEvent={onLateEvent} flushQueueOnUnmount />
			<Subscriber
				topic={Topics.AGENT_EDITOR}
				triggerLatest
				onEvent={onLateEvent}
				flushQueueOnUnmount
			/>
		</>,
	);
	expect(onLateEvent).not.toHaveBeenCalled();
});
