import React from 'react';

import { renderHook } from '@testing-library/react';

import { LoomRecordingAllowedContext } from './LoomRecordingAllowedContext';
import { getPendingOnceEvent, publish, usePublish, useSubscribe, useSubscribeAll } from './main';
import { Topics, type Payload, type RovoRemixConsumer, type Topic } from './types';

describe('PubSub', () => {
	let callback = jest.fn();
	const topic = 'ai-mate';
	const payload: Payload = {
		type: 'message-send',
		data: { prompt: 'Hello, world!' },
		source: 'my-source',
	};

	afterEach(() => {
		callback.mockClear();
	});

	describe('useSubscribe and usePublish', () => {
		it('inspects a pending event without consuming it and stops exposing it after replay', () => {
			const event: Payload = {
				type: 'chat-new',
				source: 'post-office-marketing',
				consumeOnce: true,
				data: { dialogues: [], prompt: 'Compare totals' },
			};
			publish(topic, event);
			expect(getPendingOnceEvent(topic, 'preview')).toBe(event);
			expect(getPendingOnceEvent(topic, 'preview')).toBe(event);
			const listener = renderHook(() =>
				useSubscribe(
					{ topic, triggerLatest: true, consumeOnceKey: 'preview', clearLatestOnUnmount: true },
					callback,
				),
			);
			expect(callback).toHaveBeenCalledTimes(1);
			expect(getPendingOnceEvent(topic, 'preview')).toBeUndefined();
			expect(getPendingOnceEvent(topic, 'another')).toBeUndefined();
			listener.unmount();
			expect(getPendingOnceEvent(topic, 'another')).toBeUndefined();
		});

		it('carries the originating Loom opt-out across the bus only for the modal prompt', () => {
			const event: Payload = {
				type: 'chat-new',
				source: 'test',
				data: { dialogues: [], prompt: 'Create a page' },
			};
			const modal = renderHook(() => usePublish(topic), {
				wrapper: ({ children }) => (
					<LoomRecordingAllowedContext.Provider value={false}>
						{children}
					</LoomRecordingAllowedContext.Provider>
				),
			});
			const chat = renderHook(() => usePublish(topic));
			modal.result.current(event);
			modal.unmount();

			const receiver = renderHook(() => useSubscribe({ topic, triggerLatest: true }, callback));
			expect(callback).toHaveBeenLastCalledWith({
				...event,
				skipLoomRecordingAttribution: true,
			});
			chat.result.current(event);
			expect(callback).toHaveBeenLastCalledWith(event);
			expect(event).not.toHaveProperty('skipLoomRecordingAttribution');
			receiver.unmount();
			chat.unmount();
		});

		it('delivers open-tools without replacing the queued action or replaying the command', () => {
			const openTools: Payload = {
				type: 'agent-editor-open-tools',
				openChat: false,
				source: 'studio',
				data: { agentId: 'agent-id', cloudId: 'cloud-id' },
			};
			const liveCallback = jest.fn();
			const replayCallback = jest.fn();
			const { unmount } = renderHook(() => useSubscribe({ topic }, liveCallback));
			publish(topic, payload);
			publish(topic, openTools);
			expect(liveCallback).toHaveBeenLastCalledWith(openTools);
			const { unmount: unmountReplay } = renderHook(() =>
				useSubscribe({ topic, triggerLatest: true }, replayCallback),
			);
			expect(replayCallback).toHaveBeenCalledTimes(1);
			expect(replayCallback).toHaveBeenCalledWith(payload);
			unmount();
			unmountReplay();
			const afterCommand = jest.fn();
			publish(topic, openTools);
			const { unmount: unmountAfterCommand } = renderHook(() =>
				useSubscribe({ topic, triggerLatest: true }, afterCommand),
			);
			expect(afterCommand).not.toHaveBeenCalled();
			unmountAfterCommand();
		});

		it('preserves rejected replay without claiming its consumption key', () => {
			const queued: Payload = { ...payload, consumeOnce: true };
			publish(topic, queued);
			const rejected = jest.fn();
			const first = renderHook(() =>
				useSubscribe(
					{ topic, triggerLatest: true, consumeOnceKey: 'filtered-replay', filter: () => false },
					rejected,
				),
			);
			const accepted = jest.fn();
			const second = renderHook(() =>
				useSubscribe({ topic, triggerLatest: true, consumeOnceKey: 'filtered-replay' }, accepted),
			);
			expect(rejected).not.toHaveBeenCalled();
			expect(accepted).toHaveBeenCalledTimes(1);
			expect(accepted).toHaveBeenCalledWith(queued);
			first.unmount();
			second.unmount();
		});

		it('filters live events before claiming the shared consumption key', () => {
			const rejected = jest.fn();
			const accepted = jest.fn();
			const first = renderHook(() =>
				useSubscribe({ topic, consumeOnceKey: 'filtered-live', filter: () => false }, rejected),
			);
			const second = renderHook(() =>
				useSubscribe({ topic, consumeOnceKey: 'filtered-live' }, accepted),
			);
			publish(topic, { ...payload, consumeOnce: true });
			expect(rejected).not.toHaveBeenCalled();
			expect(accepted).toHaveBeenCalledTimes(1);
			first.unmount();
			second.unmount();
		});

		it('uses the latest filter without resubscribing or replaying on rerender', () => {
			const callback = jest.fn();
			publish(topic, payload);
			const hook = renderHook(
				({ accept }) =>
					useSubscribe({ topic, triggerLatest: true, filter: () => accept }, callback),
				{ initialProps: { accept: false } },
			);
			hook.rerender({ accept: true });
			expect(callback).not.toHaveBeenCalled();
			publish(topic, payload);
			expect(callback).toHaveBeenCalledTimes(1);
			hook.rerender({ accept: false });
			publish(topic, payload);
			expect(callback).toHaveBeenCalledTimes(1);
			hook.unmount();
		});

		it('preserves a new event published synchronously during replay', () => {
			const approved: Payload = {
				...payload,
				data: { prompt: 'Approved launch' },
				consumeOnce: true,
			};
			publish(topic, payload);
			const { unmount } = renderHook(() =>
				useSubscribe({ topic, triggerLatest: true }, (event) => {
					if (event === payload) {
						publish(topic, approved);
					}
				}),
			);
			const lateConsumer = jest.fn();
			const { unmount: unmountLate } = renderHook(() =>
				useSubscribe({ topic, triggerLatest: true, consumeOnceKey: 'late-launch' }, lateConsumer),
			);
			expect(lateConsumer).toHaveBeenCalledTimes(1);
			expect(lateConsumer).toHaveBeenCalledWith(approved);
			const { unmount: unmountDuplicate } = renderHook(() =>
				useSubscribe({ topic, triggerLatest: true, consumeOnceKey: 'late-launch' }, lateConsumer),
			);
			expect(lateConsumer).toHaveBeenCalledTimes(1);
			unmount();
			unmountLate();
			unmountDuplicate();
		});

		it('clears replay when its callback publishes an ignored notification', () => {
			publish(topic, payload);
			const { unmount } = renderHook(() =>
				useSubscribe({ topic, triggerLatest: true }, (event) => {
					if (event === payload) {
						publish(topic, {
							type: 'agent-editor-open-tools',
							openChat: false,
							source: 'studio',
							data: { agentId: 'agent-id', cloudId: 'cloud-id' },
						});
					}
				}),
			);
			const lateConsumer = jest.fn();
			const { unmount: unmountLate } = renderHook(() =>
				useSubscribe({ topic, triggerLatest: true }, lateConsumer),
			);
			expect(lateConsumer).not.toHaveBeenCalled();
			unmount();
			unmountLate();
		});

		it('should publish without requiring a React hook', () => {
			const { unmount } = renderHook(() => useSubscribe({ topic }, callback));

			publish(topic, payload);

			expect(callback).toHaveBeenCalledWith(payload);
			unmount();
		});

		it('should subscribe and publish correctly', () => {
			const { unmount } = renderHook(() => useSubscribe({ topic }, callback));
			const { result } = renderHook(() => usePublish(topic));
			result.current(payload);
			expect(callback).toHaveBeenCalled();
			unmount();
		});

		it('should not call the callback if the topic does not match', () => {
			const wrongTopic = 'sain';
			const unrelatedCallback = jest.fn();
			const { unmount } = renderHook(() =>
				useSubscribe({ topic: wrongTopic as Topic }, unrelatedCallback),
			);
			const { result } = renderHook(() => usePublish(topic));
			result.current(payload);
			expect(unrelatedCallback).not.toHaveBeenCalled();
			unmount();
		});

		it('should unsubscribe when the component unmounts', () => {
			const { unmount } = renderHook(() => useSubscribe({ topic }, callback));
			unmount();
			const { result } = renderHook(() => usePublish(topic));
			result.current(payload);
			expect(callback).not.toHaveBeenCalled();
		});

		it('clears only the subscribed topic latest event on unmount when requested', () => {
			const remixTopic = Topics.ROVO_REMIX;
			const remixPayload: Payload = {
				type: 'update-rovo-remix-preset',
				source: 'editor-selection',
				data: { remixConsumer: 'editor', remixPreset: 'selection' },
			};
			const { unmount } = renderHook(() =>
				useSubscribe({ topic, clearLatestOnUnmount: true }, callback),
			);

			publish(topic, payload);
			publish(remixTopic, remixPayload);
			unmount();
			callback.mockClear();

			const { unmount: unmountTopicReplay } = renderHook(() =>
				useSubscribe({ topic, triggerLatest: true }, callback),
			);
			expect(callback).not.toHaveBeenCalled();

			const { unmount: unmountRemixReplay } = renderHook(() =>
				useSubscribe({ topic: remixTopic, triggerLatest: true }, callback),
			);
			expect(callback).toHaveBeenCalledWith(remixPayload);
			unmountTopicReplay();
			unmountRemixReplay();
		});

		it('should unsubscribe the correct callback when multiple subscribers exist', () => {
			const callbackA = jest.fn();
			const callbackB = jest.fn();

			const { unmount: unmountA } = renderHook(() => useSubscribe({ topic }, callbackA));
			const { unmount: unmountB } = renderHook(() => useSubscribe({ topic }, callbackB));
			// Expected stack: [callbackA, callbackB]

			unmountA();
			// Expected stack: [callbackB]

			renderHook(() => useSubscribe({ topic }, callbackA));
			// Expected stack: [callbackB, callbackA]

			unmountB();
			// Expected stack: [callbackA]

			const { result } = renderHook(() => usePublish(topic));
			result.current(payload);

			expect(callbackA).toHaveBeenCalled();
			expect(callbackB).not.toHaveBeenCalled();
		});

		describe('useSubscribe with triggerLatest', () => {
			it.each<RovoRemixConsumer>(['editor', 'renderer'])(
				'should replay a queued %s Remix open event for a lazy subscriber',
				(remixConsumer) => {
					const openRemix: Payload = {
						type: 'open-rovo-remix-sidebar',
						source: `${remixConsumer}-remix-entry-point`,
						openChat: true,
						data: { remixConsumer, remixPreset: 'page' },
					};

					publish(Topics.ROVO_REMIX_LAUNCH, openRemix);
					const { unmount } = renderHook(() =>
						useSubscribe({ topic: Topics.ROVO_REMIX_LAUNCH, triggerLatest: true }, callback),
					);

					expect(callback).toHaveBeenCalledWith(openRemix);
					unmount();
				},
			);

			it('should preserve a queued Remix preset across a submission', () => {
				const presetUpdate: Payload = {
					type: 'update-rovo-remix-preset',
					source: 'renderer-selection',
					data: { remixConsumer: 'renderer', remixPreset: 'selection' },
				};

				publish(Topics.ROVO_REMIX, presetUpdate);
				publish(Topics.ROVO_REMIX, {
					type: 'submit-rovo-remix',
					source: 'rovo-chat-remix',
					consumeOnce: true,
					data: {
						remixConsumer: 'renderer',
						remixPreset: 'selection',
						remixOption: 'infographic',
						userPrompt: 'Summarize this selection',
					},
				});
				publish(Topics.ROVO_REMIX, {
					type: 'rovo-remix-handoff-failed',
					source: 'editor-rovo-remix',
				});

				const { unmount } = renderHook(() =>
					useSubscribe({ topic: Topics.ROVO_REMIX, triggerLatest: true }, callback),
				);

				expect(callback).toHaveBeenCalledTimes(1);
				expect(callback).toHaveBeenCalledWith(presetUpdate);
				unmount();
			});

			it('should call the latest topic event when subscribing after the event was published', () => {
				const { result } = renderHook(() => usePublish(topic));
				result.current(payload);
				const { unmount } = renderHook(() =>
					useSubscribe({ topic, triggerLatest: true }, callback),
				);
				expect(callback).toHaveBeenCalledWith(payload);
				unmount();
			});

			it('should not call the latest topic event when triggerLatest is false', () => {
				const { result } = renderHook(() => usePublish(topic));
				result.current(payload);
				const { unmount } = renderHook(() =>
					useSubscribe({ topic, triggerLatest: false }, callback),
				);
				expect(callback).not.toHaveBeenCalled();
				unmount();
			});

			it('should not call the latest topic event if another subscriber has already consumed it', () => {
				const { result } = renderHook(() => usePublish(topic));
				const anotherCallback = jest.fn();

				result.current(payload);
				const { unmount: unmount1 } = renderHook(() =>
					useSubscribe({ topic, triggerLatest: true }, anotherCallback),
				);
				const { unmount: unmount2 } = renderHook(() =>
					useSubscribe({ topic, triggerLatest: true }, callback),
				);

				expect(anotherCallback).toHaveBeenCalledWith(payload);
				expect(callback).not.toHaveBeenCalled();
				unmount1();
				unmount2();
			});

			it('should not put certain events to `triggerLatest`', () => {
				const { result } = renderHook(() => usePublish(topic));
				const callback = jest.fn();

				result.current({
					type: 'agent-changed',
					data: { agent: { id: '123', name: 'John Doe', identityAccountId: '456' } },
					source: 'test-source',
				});

				const { unmount } = renderHook(() =>
					useSubscribe({ topic, triggerLatest: true }, callback),
				);

				expect(callback).not.toHaveBeenCalled();
				unmount();
			});

			it('delivers question answers live without replaying them to a later card', () => {
				const answer: Payload = {
					type: 'ask-question-chat-answer-submitted',
					source: 'chatInput',
					data: {
						conversationId: 'conversation',
						messageId: 'message',
						invocationId: 'question',
						text: 'My answer',
						claim: () => true,
					},
				};
				const liveCallback = jest.fn();
				const replayCallback = jest.fn();
				const { unmount: unmountLive } = renderHook(() =>
					useSubscribe({ topic: 'ai-mate-actions' }, liveCallback),
				);
				publish('ai-mate-actions', answer);
				expect(liveCallback).toHaveBeenCalledWith(answer);
				unmountLive();
				const { unmount } = renderHook(() =>
					useSubscribe({ topic: 'ai-mate-actions', triggerLatest: true }, replayCallback),
				);
				expect(replayCallback).not.toHaveBeenCalled();
				unmount();
			});

			it('delivers `chat-link-draft` live but never replays it to a later subscriber', () => {
				const linkDraft: Payload = {
					type: 'chat-link-draft',
					data: { input: { prompt: 'Summarize my open work' }, claim: () => true },
					source: 'test-source',
				};
				const liveCallback = jest.fn();
				const replayCallback = jest.fn();
				const { unmount: unmountLive } = renderHook(() => useSubscribe({ topic }, liveCallback));

				publish(topic, linkDraft);

				expect(liveCallback).toHaveBeenCalledTimes(1);
				expect(liveCallback).toHaveBeenCalledWith(linkDraft);

				const { unmount: unmountReplay } = renderHook(() =>
					useSubscribe({ topic, triggerLatest: true }, replayCallback),
				);

				expect(replayCallback).not.toHaveBeenCalled();
				unmountLive();
				unmountReplay();
			});

			it('does not let `jira-create-context-payload` overwrite a queued action event', () => {
				const chatNew: Payload = {
					type: 'chat-new',
					data: { dialogues: [] },
					source: 'jira-list-child-create-rovo',
				};
				const jiraCreateContext: Payload = {
					type: 'jira-create-context-payload',
					data: { draftWorkItems: null },
					source: 'useJiraContext',
				};

				const { result } = renderHook(() => usePublish(topic));
				const callback = jest.fn();

				result.current(chatNew);
				result.current(jiraCreateContext);

				const { unmount } = renderHook(() =>
					useSubscribe({ topic, triggerLatest: true }, callback),
				);

				expect(callback).toHaveBeenCalledTimes(1);
				expect(callback).toHaveBeenCalledWith(chatNew);
				unmount();
			});

			it('does not let `set-message-context` overwrite a queued action event', () => {
				const insertPrompt: Payload = {
					type: 'insert-prompt',
					data: { prompt: '/create-work-items', overrideAutoSend: true },
					source: 'rovo-action-trigger',
				};
				const setMessageContext: Payload = {
					type: 'set-message-context',
					data: { contextKey: 'agents_and_mcps_in_jira', setContext: (ctx) => ctx },
					source: 'rovo-for-jira-onboarding',
				};

				const { result } = renderHook(() => usePublish(topic));
				const callback = jest.fn();

				result.current(insertPrompt);
				result.current(setMessageContext);

				const { unmount } = renderHook(() =>
					useSubscribe({ topic, triggerLatest: true }, callback),
				);

				expect(callback).toHaveBeenCalledTimes(1);
				expect(callback).toHaveBeenCalledWith(insertPrompt);
				unmount();
			});

			it('does not let `conversation-read` overwrite a queued action event', () => {
				const chatOpen: Payload = {
					type: 'chat-open',
					data: { channelId: 'conversation-id' },
					source: 'agent-session-card',
				};
				const conversationRead: Payload = {
					type: 'conversation-read',
					openChat: false,
					data: { channelId: 'conversation-id' },
					source: 'agent-session-card',
				};

				const { result } = renderHook(() => usePublish(topic));
				const callback = jest.fn();

				result.current(chatOpen);
				result.current(conversationRead);

				const { unmount } = renderHook(() =>
					useSubscribe({ topic, triggerLatest: true }, callback),
				);

				expect(callback).toHaveBeenCalledTimes(1);
				expect(callback).toHaveBeenCalledWith(chatOpen);
				unmount();
			});
		});
	});
	describe('useSubscribeAll', () => {
		it('should call the callback for all topics', () => {
			const callbackAll = jest.fn();
			const { unmount: unmount1 } = renderHook(() =>
				useSubscribe({ topic: 'another-topic' as Topic }, callback),
			);
			const { unmount: unmount2 } = renderHook(() => useSubscribe({ topic }, callback));
			const { unmount: unmount3 } = renderHook(() => useSubscribe({ topic }, callback));
			renderHook(() => useSubscribeAll(callbackAll));
			const { result } = renderHook(() => usePublish(topic));
			result.current(payload);
			const { result: result2 } = renderHook(() => usePublish('another-topic' as Topic));
			result2.current(payload);
			// should match number of subscribers using `callback`
			expect(callback).toHaveBeenCalledTimes(3);
			expect(callbackAll).toHaveBeenCalledWith(payload);
			// should match number of publish events
			expect(callbackAll).toHaveBeenCalledTimes(2);
			unmount1();
			unmount2();
			unmount3();
		});
	});
	describe('consumeOnce', () => {
		it('should continue broadcasting events that are not marked as consumeOnce', () => {
			const callbackA = jest.fn();
			const callbackB = jest.fn();

			const { unmount: unmountA } = renderHook(() =>
				useSubscribe({ topic, consumeOnceKey: 'same-key' }, callbackA),
			);
			const { unmount: unmountB } = renderHook(() =>
				useSubscribe({ topic, consumeOnceKey: 'same-key' }, callbackB),
			);
			const { result } = renderHook(() => usePublish(topic));

			result.current(payload);

			expect(callbackA).toHaveBeenCalledWith(payload);
			expect(callbackB).toHaveBeenCalledWith(payload);
			unmountA();
			unmountB();
		});

		it('should process consumeOnce events once for subscribers sharing the same key', () => {
			const callbackA = jest.fn();
			const callbackB = jest.fn();
			const consumeOncePayload: Payload = { ...payload, consumeOnce: true };

			const { unmount: unmountA } = renderHook(() =>
				useSubscribe({ topic, consumeOnceKey: 'same-key' }, callbackA),
			);
			const { unmount: unmountB } = renderHook(() =>
				useSubscribe({ topic, consumeOnceKey: 'same-key' }, callbackB),
			);
			const { result } = renderHook(() => usePublish(topic));

			result.current(consumeOncePayload);

			expect(callbackA).toHaveBeenCalledWith(consumeOncePayload);
			expect(callbackB).not.toHaveBeenCalled();
			unmountA();
			unmountB();
		});

		it('should process consumeOnce events once per consumeOnceKey', () => {
			const callbackA = jest.fn();
			const callbackB = jest.fn();
			const consumeOncePayload: Payload = { ...payload, consumeOnce: true };

			const { unmount: unmountA } = renderHook(() =>
				useSubscribe({ topic, consumeOnceKey: 'first-key' }, callbackA),
			);
			const { unmount: unmountB } = renderHook(() =>
				useSubscribe({ topic, consumeOnceKey: 'second-key' }, callbackB),
			);
			const { result } = renderHook(() => usePublish(topic));

			result.current(consumeOncePayload);

			expect(callbackA).toHaveBeenCalledWith(consumeOncePayload);
			expect(callbackB).toHaveBeenCalledWith(consumeOncePayload);
			unmountA();
			unmountB();
		});

		it('should let subscribers without consumeOnceKey observe consumeOnce events', () => {
			const observerCallback = jest.fn();
			const consumingCallback = jest.fn();
			const consumeOncePayload: Payload = { ...payload, consumeOnce: true };

			const { unmount: unmountObserver } = renderHook(() =>
				useSubscribe({ topic }, observerCallback),
			);
			const { unmount: unmountConsuming } = renderHook(() =>
				useSubscribe({ topic, consumeOnceKey: 'consuming-key' }, consumingCallback),
			);
			const { result } = renderHook(() => usePublish(topic));

			result.current(consumeOncePayload);

			expect(observerCallback).toHaveBeenCalledWith(consumeOncePayload);
			expect(consumingCallback).toHaveBeenCalledWith(consumeOncePayload);
			unmountObserver();
			unmountConsuming();
		});

		it('should not replay consumed consumeOnce events to triggerLatest subscribers with the same key', () => {
			const callbackA = jest.fn();
			const callbackB = jest.fn();
			const consumeOncePayload: Payload = { ...payload, consumeOnce: true };

			const { unmount: unmountA } = renderHook(() =>
				useSubscribe({ topic, consumeOnceKey: 'trigger-latest-key' }, callbackA),
			);
			const { result } = renderHook(() => usePublish(topic));
			result.current(consumeOncePayload);

			const { unmount: unmountB } = renderHook(() =>
				useSubscribe(
					{ topic, triggerLatest: true, consumeOnceKey: 'trigger-latest-key' },
					callbackB,
				),
			);

			expect(callbackA).toHaveBeenCalledWith(consumeOncePayload);
			expect(callbackB).not.toHaveBeenCalled();
			unmountA();
			unmountB();
		});

		it('should allow useSubscribeAll observers to receive consumeOnce events without consuming them', () => {
			const callbackA = jest.fn();
			const callbackB = jest.fn();
			const callbackAll = jest.fn();
			const consumeOncePayload: Payload = { ...payload, consumeOnce: true };

			const { unmount: unmountAll } = renderHook(() => useSubscribeAll(callbackAll));
			const { unmount: unmountA } = renderHook(() =>
				useSubscribe({ topic, consumeOnceKey: 'same-key-with-observer' }, callbackA),
			);
			const { unmount: unmountB } = renderHook(() =>
				useSubscribe({ topic, consumeOnceKey: 'same-key-with-observer' }, callbackB),
			);
			const { result } = renderHook(() => usePublish(topic));

			result.current(consumeOncePayload);

			expect(callbackAll).toHaveBeenCalledWith(consumeOncePayload);
			expect(callbackA).toHaveBeenCalledWith(consumeOncePayload);
			expect(callbackB).not.toHaveBeenCalled();
			unmountAll();
			unmountA();
			unmountB();
		});
	});
});
