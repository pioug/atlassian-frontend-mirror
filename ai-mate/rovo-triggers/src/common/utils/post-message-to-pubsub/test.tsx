import React from 'react';

import { act, render, renderHook, waitFor } from '@testing-library/react';
import { bind } from 'bind-event-listener';

import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import { usePublish } from '../../../main';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

import {
	isAllowedOrigin,
	ROVO_POST_MESSAGE_ACK_EVENT_TYPE,
	ROVO_POST_MESSAGE_EVENT_TYPE,
	RovoPostMessagePubsubListener,
	useRovoPostMessageToPubsub,
} from './index';

describe('isAllowedOrigin', () => {
	[
		{ url: 'https://pug.jira-dev.com', expected: true },
		{ url: 'http://pug.jira-dev.com', expected: false },
		{ url: 'https://jira-dev.com', expected: false },

		{ url: 'https://hello.jira.atlassian.cloud', expected: true },
		{ url: 'http://hello.jira.atlassian.cloud', expected: false },
		{ url: 'https://jira.atlassian.cloud', expected: false },
		{ url: 'https://hello.confluence.atlassian.cloud', expected: false },

		{ url: 'https://home.stg.atlassian.com', expected: true },
		{ url: 'https://home.atlassian.com', expected: true },

		{ url: 'https://hello.atlassian.net', expected: true },
		{ url: 'https://atlassian.net', expected: false },

		{ url: 'https://rovo-extension-web.stg-east.frontend.public.atl-paas.net/', expected: true },
		{ url: 'https://governator-ui.prod-east.frontend.public.atl-paas.net/', expected: true },

		{ url: 'https://localhost', expected: true },
		{ url: 'http://localhost:9000', expected: true },

		{ url: 'https://bitbucket.org', expected: true },
		{ url: 'https://trello.com', expected: true },
	].forEach(({ url, expected }) => {
		test(`should return ${expected} for ${url}`, () => {
			expect(isAllowedOrigin(url)).toBe(expected);
		});
	});
});

jest.mock('bind-event-listener');
jest.mock('../../../main', () => ({
	usePublish: jest.fn(),
}));

const usePublishMock = usePublish as jest.Mock;
const bindMock = bind as jest.Mock;

describe('RovoPostMessagePubsubListener', () => {
	const publishMock = jest.fn();
	beforeEach(() => {
		jest.clearAllMocks();
		usePublishMock.mockReturnValue(publishMock);
	});

	test('only publish event if origin is allowed', async () => {
		render(<RovoPostMessagePubsubListener />);

		const event = new MessageEvent('message', {
			data: {
				eventType: ROVO_POST_MESSAGE_EVENT_TYPE,
			},
			origin: 'http://example.com',
		});

		await waitFor(() => {
			expect(bindMock).toHaveBeenCalled();
		});

		const handler = bindMock.mock.calls[0][1].listener;
		handler(event);

		expect(publishMock).not.toHaveBeenCalled();
	});

	test('only publish event if data.eventType is ROVO_POST_MESSAGE_EVENT_TYPE', async () => {
		render(<RovoPostMessagePubsubListener />);

		const event = new MessageEvent('message', {
			data: {
				eventType: 'some-other-event-type',
			},
		});

		await waitFor(() => {
			expect(bindMock).toHaveBeenCalled();
		});

		const handler = bindMock.mock.calls[0][1].listener;
		handler(event);

		expect(publishMock).not.toHaveBeenCalled();
	});

	test('publish event if data.eventType is ROVO_POST_MESSAGE_EVENT_TYPE and origin is allowed', async () => {
		render(<RovoPostMessagePubsubListener />);

		const postMessageMock = jest.fn();
		const event = new MessageEvent('message', {
			data: {
				eventType: ROVO_POST_MESSAGE_EVENT_TYPE,
				payload: { type: 'chat-new' },
				payloadId: '13412',
			},
			origin: 'https://pug.jira-dev.com',
			source: {
				postMessage: postMessageMock,
			} as any,
		});

		await waitFor(() => {
			expect(bindMock).toHaveBeenCalled();
		});

		const handler = bindMock.mock.calls[0][1].listener;
		handler(event);

		expect(publishMock).toHaveBeenCalledTimes(1);
		expect(publishMock).toHaveBeenCalledWith({ type: 'chat-new' });
		expect(postMessageMock).toHaveBeenCalledTimes(1);
		expect(postMessageMock).toHaveBeenCalledWith(
			{
				eventType: ROVO_POST_MESSAGE_ACK_EVENT_TYPE,
				payloadId: '13412',
			},
			{
				targetOrigin: '*',
			},
		);
	});

	test('drops a chat-link-draft event from an allowed origin without acknowledging it', async () => {
		render(<RovoPostMessagePubsubListener />);

		const postMessageMock = jest.fn();
		const event = new MessageEvent('message', {
			data: {
				eventType: ROVO_POST_MESSAGE_EVENT_TYPE,
				payload: {
					type: 'chat-link-draft',
					source: 'embedded-frame',
					data: { input: { prompt: 'Summarize my open work' } },
				},
				payloadId: '13413',
			},
			origin: 'https://pug.jira-dev.com',
			source: {
				postMessage: postMessageMock,
			} as any,
		});

		await waitFor(() => {
			expect(bindMock).toHaveBeenCalled();
		});

		const handler = bindMock.mock.calls[0][1].listener;
		handler(event);

		expect(publishMock).not.toHaveBeenCalled();
		expect(postMessageMock).not.toHaveBeenCalled();
	});
});

describe('useRovoPostMessageToPubsub publishWithPostMessage', () => {
	jest.useFakeTimers();

	const publishMock = jest.fn();
	beforeEach(() => {
		jest.clearAllMocks();
		usePublishMock.mockReturnValue(publishMock);
	});

	test('should publish event, set correct `isWaitingForAck` status and call onAcknowledgeTimeout if no ROVO_POST_MESSAGE_ACK_EVENT_TYPE received after timeout', async () => {
		const { result, rerender } = renderHook(() => useRovoPostMessageToPubsub());

		await waitFor(() => {
			expect(bindMock).toHaveBeenCalled();
		});

		const onAcknowledgeTimeout = jest.fn();

		const payload = {
			type: 'chat-new' as const,
			source: 'test source',
			data: {
				dialogues: [],
				name: 'test name',
			},
		};
		act(() => {
			result.current.publishWithPostMessage({
				payload,
				onAcknowledgeTimeout,
			});
		});

		rerender();
		expect(result.current.isWaitingForAck).toBe(true);

		act(() => {
			jest.runAllTimers();
		});

		expect(onAcknowledgeTimeout).toHaveBeenCalledTimes(1);
		expect(onAcknowledgeTimeout).toHaveBeenCalledWith({
			payload,
		});

		rerender();
		expect(result.current.isWaitingForAck).toBe(false);
	});

	test('does not post a chat-link-draft event and reports it as unacknowledged', async () => {
		const { result } = renderHook(() => useRovoPostMessageToPubsub());

		await waitFor(() => {
			expect(bindMock).toHaveBeenCalled();
		});

		const targetWindow = { postMessage: jest.fn() } as unknown as Window;
		const onAcknowledgeTimeout = jest.fn();
		const payload = {
			type: 'chat-link-draft' as const,
			source: 'test source',
			data: { input: { prompt: 'Summarize my week' }, claim: () => true },
		};

		act(() => {
			result.current.publishWithPostMessage({ targetWindow, payload, onAcknowledgeTimeout });
		});
		act(() => {
			jest.runAllTimers();
		});

		expect(targetWindow.postMessage).not.toHaveBeenCalled();
		expect(onAcknowledgeTimeout).toHaveBeenCalledWith({ payload });
	});

	test('a blocked chat-link-draft event does not disturb a message already waiting', async () => {
		const postMessageSpy = jest.spyOn(window.parent, 'postMessage');
		const { result, rerender } = renderHook(() => useRovoPostMessageToPubsub());

		await waitFor(() => {
			expect(bindMock).toHaveBeenCalled();
		});

		const onWaitingTimeout = jest.fn();
		const onBlockedTimeout = jest.fn();
		const blockedPayload = {
			type: 'chat-link-draft' as const,
			source: 'test source',
			data: { input: { prompt: 'Summarize my week' }, claim: () => true },
		};
		act(() => {
			result.current.publishWithPostMessage({
				payload: {
					type: 'chat-new' as const,
					source: 'test source',
					data: { dialogues: [], name: 'test name' },
				},
				onAcknowledgeTimeout: onWaitingTimeout,
			});
			result.current.publishWithPostMessage({
				payload: blockedPayload,
				onAcknowledgeTimeout: onBlockedTimeout,
			});
		});

		expect(postMessageSpy).toHaveBeenCalledTimes(1);
		const handler = bindMock.mock.calls[0][1].listener;
		act(() =>
			handler(
				new MessageEvent('message', {
					data: {
						eventType: ROVO_POST_MESSAGE_ACK_EVENT_TYPE,
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						payloadId: postMessageSpy.mock.calls[0][0].payloadId,
					},
					origin: 'https://pug.jira-dev.com',
				}),
			),
		);
		act(() => {
			jest.runAllTimers();
		});
		rerender();

		expect(onWaitingTimeout).not.toHaveBeenCalled();
		expect(onBlockedTimeout).toHaveBeenCalledWith({ payload: blockedPayload });
		expect(result.current.isWaitingForAck).toBe(false);
	});

	test('should NOT call onAcknowledgeTimeout if ROVO_POST_MESSAGE_ACK_EVENT_TYPE received', async () => {
		const postMessageSpy = jest.spyOn(window.parent, 'postMessage');
		const { result, rerender } = renderHook(() => useRovoPostMessageToPubsub());

		await waitFor(() => {
			expect(bindMock).toHaveBeenCalled();
		});

		const onAcknowledgeTimeout = jest.fn();
		const payload = {
			type: 'chat-new' as const,
			source: 'test source',
			data: {
				dialogues: [],
				name: 'test name',
			},
		};
		act(() => {
			result.current.publishWithPostMessage({
				payload,
				onAcknowledgeTimeout,
			});
		});

		rerender();
		expect(result.current.isWaitingForAck).toBe(true);

		const event = new MessageEvent('message', {
			data: {
				eventType: ROVO_POST_MESSAGE_ACK_EVENT_TYPE,
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				payloadId: postMessageSpy.mock.calls[0][0].payloadId,
			},
			origin: 'https://pug.jira-dev.com',
		});

		const handler = bindMock.mock.calls[0][1].listener;
		act(() => handler(event));

		act(() => {
			jest.runAllTimers();
		});

		rerender();

		expect(result.current.isWaitingForAck).toBe(false);
		expect(onAcknowledgeTimeout).not.toHaveBeenCalled();
	});

	test('should only cancel onAcknowledgeTimeout that matches payloadId', async () => {
		const postMessageSpy = jest.spyOn(window.parent, 'postMessage');

		// simulate multiple hooks sending publishWithPostMessage at the same time
		// so there are 2 payloads with different payloadId
		// and then acknowledge the first one
		const { result: resultOne, rerender: rerenderOne } = renderHook(() =>
			useRovoPostMessageToPubsub(),
		);
		const { result: resultTwo, rerender: rerenderTwo } = renderHook(() =>
			useRovoPostMessageToPubsub(),
		);

		await waitFor(() => {
			expect(bindMock).toHaveBeenCalledTimes(2);
		});

		const onAcknowledgeTimeout = jest.fn();
		const payloadOne = {
			type: 'chat-new' as const,
			source: 'test source',
			data: {
				dialogues: [],
				name: 'test name',
			},
		};
		const payloadTwo = {
			...payloadOne,
			source: 'test source 2',
		};

		act(() => {
			resultOne.current.publishWithPostMessage({
				payload: payloadOne,
				onAcknowledgeTimeout,
			});
			resultTwo.current.publishWithPostMessage({
				payload: payloadTwo,
				onAcknowledgeTimeout,
			});
		});

		// @ts-expect-error - TS2532 - Object is possibly undefined.
		const payloadIdOne = postMessageSpy.mock.calls[0][0].payloadId;

		// cancel the timeout for the first hook
		const event = new MessageEvent('message', {
			data: {
				eventType: ROVO_POST_MESSAGE_ACK_EVENT_TYPE,
				payloadId: payloadIdOne,
			},
			origin: 'https://pug.jira-dev.com',
		});

		const handlerOne = bindMock.mock.calls[0][1].listener;
		const handlerTwo = bindMock.mock.calls[1][1].listener;
		act(() => {
			handlerOne(event);
			handlerTwo(event);
		});

		rerenderOne();
		rerenderTwo();

		expect(resultOne.current.isWaitingForAck).toBe(false);
		expect(resultTwo.current.isWaitingForAck).toBe(true);

		act(() => {
			jest.runAllTimers();
		});

		// the 2nd hook should be timed out
		expect(onAcknowledgeTimeout).toHaveBeenCalledTimes(1);
		expect(onAcknowledgeTimeout).toHaveBeenCalledWith({
			payload: payloadTwo,
		});
	});
});
