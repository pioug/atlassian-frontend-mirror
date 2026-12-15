import * as featureFlags from '@atlaskit/platform-feature-flags/fg';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { ROVO_PARAM_PREFIX } from './constants';
import {
	addPrefix,
	addRovoParamsToUrl,
	encodeRovoParams,
	firstCharLower,
	firstCharUpper,
	getListOfRovoParams,
	getRovoParams,
	removePrefix,
	updatePageRovoParams,
} from './index';
import type { RovoChatParams, ValidParam } from './types';

describe('Rovo Query', () => {
	beforeAll(() => {
		jest.spyOn(window.history, 'replaceState').mockImplementation(() => {});

		jsdom.reconfigure({
			url: 'http://example.com',
		});
		Object.defineProperty(window, 'history', {
			value: {
				pushState: jest.fn(),
				replaceState: jest.fn(),
			},
			writable: true,
		});
	});

	beforeEach(() => {
		jest.clearAllMocks();
	});

	describe('getRovoParams', () => {
		it('should return an empty object if no params are present', () => {
			const params = getRovoParams();
			expect(params).toEqual({});
		});

		it('should return the correct params', () => {
			const params = getRovoParams(`http://example.com/?rovoChatPathway=chat`);
			expect(params).toEqual({ pathway: 'chat' });
		});

		it.each([
			'library',
			'all-spaces',
			'recommended-spaces',
			'ai-inbox',
			'scheduled-details',
		] as const)('should read the %s pathway', (pathway) => {
			const expected: RovoChatParams = { pathway };
			expect(getRovoParams(`http://example.com/?rovoChatPathway=${pathway}`)).toEqual(expected);
		});

		it('should read rovoChatSpaceId and rovoChatInitiator', () => {
			const expected: RovoChatParams = { spaceId: 'space-1', initiator: 'campaign' };
			expect(
				getRovoParams(`http://example.com/?rovoChatSpaceId=space-1&rovoChatInitiator=campaign`),
			).toEqual(expected);
		});

		it('should decode rovoChatRovoJourneyId through the shared rovoJourneyId contract', () => {
			const params = getRovoParams(`http://example.com/?rovoChatRovoJourneyId=journey-123`);
			expect(params).toEqual({ rovoJourneyId: 'journey-123' });
		});

		it('leaves boolean params undefined when they are absent', () => {
			const params = getRovoParams(`http://example.com/?rovoChatPathway=chat`);
			expect(params).toEqual({ pathway: 'chat' });
		});

		describe.each([
			['rovoChatTriggerOpen', 'triggerOpen'],
			['rovoChatStagingAreaOpen', 'stagingAreaOpen'],
			['rovoChatPromptLibraryOpen', 'promptLibraryOpen'],
		] as const)('boolean param %s', (key, field) => {
			describe('with rovo_chat_strict_boolean_url_params on', () => {
				beforeEach(() => {
					passGate('rovo_chat_strict_boolean_url_params');
				});

				it.each([
					['true', true],
					['false', false],
					['', false],
					['banana', false],
					['TRUE', false],
					['1', false],
				])('parses %p as %p', (value, expected) => {
					const params = getRovoParams(`http://example.com/?${key}=${value}`);
					expect(params[field]).toBe(expected);
				});

				it('leaves non-boolean params as strings', () => {
					const params = getRovoParams(
						`http://example.com/?${key}=true&rovoChatPrompt=false&rovoChatInsertPrompt=highlight-action`,
					);
					expect(params).toEqual({
						[field]: true,
						prompt: 'false',
						insertPrompt: 'highlight-action',
					});
				});
			});

			describe('with rovo_chat_strict_boolean_url_params off', () => {
				beforeEach(() => {
					failGate('rovo_chat_strict_boolean_url_params');
				});

				it.each(['true', 'false', 'banana'])('keeps the raw value %p', (value) => {
					const params = getRovoParams(`http://example.com/?${key}=${value}`);
					expect(params[field]).toBe(value);
				});
			});
		});

		it('checks the strict boolean gate as often for three boolean params as for one, and not without one', () => {
			// passGate replaces fg with a jest-when mock, which records each fg call twice, so this
			// compares call counts instead of expecting exactly one call.
			passGate('rovo_chat_strict_boolean_url_params');
			const fgSpy = jest.mocked(featureFlags.fg);
			fgSpy.mockClear();
			const strictGateCalls = () =>
				fgSpy.mock.calls.filter(([name]) => name === 'rovo_chat_strict_boolean_url_params');

			getRovoParams('http://example.com/?rovoChatPrompt=hello');
			expect(strictGateCalls()).toHaveLength(0);

			getRovoParams('http://example.com/?rovoChatTriggerOpen=true');
			const callsForOneBooleanParam = strictGateCalls().length;
			expect(callsForOneBooleanParam).toBeGreaterThan(0);
			fgSpy.mockClear();

			getRovoParams(
				'http://example.com/?rovoChatTriggerOpen=true&rovoChatPromptLibraryOpen=true&rovoChatStagingAreaOpen=true',
			);
			expect(strictGateCalls()).toHaveLength(callsForOneBooleanParam);
		});
	});

	describe('encodeRovoParams', () => {
		it('should return the correct encoded params string', () => {
			const params: RovoChatParams = { pathway: 'chat' };
			const encoded = encodeRovoParams(params);
			expect(encoded).toEqual('rovoChatPathway=chat');
		});

		it('should return the correct encoded params string with object', () => {
			const params: RovoChatParams = { pathway: 'chat' };
			const encoded = encodeRovoParams(params, true);
			expect(encoded).toEqual({ rovoChatPathway: 'chat' });
		});
	});

	describe('updatePageRovoParams', () => {
		it.each(['/jira/browse/KAN-4', '/jira/software/projects/KAN/settings/automation'])(
			'preserves the host route and history state while restoring chat on %s',
			(pathname) => {
				passGate('rovo_chat_preserve_host_route_on_cleanup');
				const hostQuery =
					'jql=project%20%3D%20KAN&flag&&filter=a/b:c,d&filter=a+b&bad%ZZ=x&deepLinkTarget=jira';
				const hash = '#/rule/rule-id/log-action';
				const route = `http://example.com${pathname}?${hostQuery}`;
				const launch =
					'rovoChatTriggerOpen=true&rovoChatPathway=chat&%72ovoChatConversationId=original';
				const state = { key: 'host-router-key' };
				jsdom.reconfigure({ url: `${route}&${launch}${hash}` });
				Object.defineProperty(window.history, 'state', { configurable: true, value: state });
				try {
					updatePageRovoParams({ conversationId: undefined }, { historyMode: 'replace' });
					expect(window.history.replaceState).toHaveBeenCalledWith(state, '', route + hash);
					expect(window.history.pushState).not.toHaveBeenCalled();
				} finally {
					Reflect.deleteProperty(window.history, 'state');
					jsdom.reconfigure({ url: 'http://example.com' });
				}
			},
		);

		it('leaves an editor link committed during a layout switch alone', () => {
			passGate('rovo_chat_preserve_host_route_on_cleanup');
			jsdom.reconfigure({
				url: 'http://example.com/automation?deepLinkTarget=jira&rovoChatTriggerOpen=true#/rule/id/component',
			});
			try {
				updatePageRovoParams({ conversationId: undefined }, { historyMode: 'replace' });
				expect(window.history.replaceState).not.toHaveBeenCalled();
				expect(window.history.pushState).not.toHaveBeenCalled();
			} finally {
				jsdom.reconfigure({ url: 'http://example.com' });
			}
		});

		it.each([
			'stagingAreaOpen',
			'messageIdSelectedForPreview',
			'invocationIdSelectedForPreview',
		] as const)('replaces the Automation history entry when clearing %s', (field) => {
			passGate('rovo_chat_preserve_host_route_on_cleanup');
			const route =
				'http://example.com/wiki/admin/automation?filter=mine%20only&deepLinkTarget=confluence&rovoChatConversationId=original';
			const hash = '#/rule/rule-id/log-action';
			const state = { key: 'automation-router-key' };
			jsdom.reconfigure({ url: `${route}&${addPrefix(field)}=true${hash}` });
			Object.defineProperty(window.history, 'state', { configurable: true, value: state });
			try {
				updatePageRovoParams({ [field]: undefined });
				expect(window.history.replaceState).toHaveBeenCalledWith(state, '', route + hash);
				expect(window.history.pushState).not.toHaveBeenCalled();
			} finally {
				Reflect.deleteProperty(window.history, 'state');
				jsdom.reconfigure({ url: 'http://example.com' });
			}
		});

		// Adding params is a user-initiated navigation, so it must keep pushing a new entry.
		it('should push the updated params by default', () => {
			const params: RovoChatParams = { pathway: 'chat' };
			updatePageRovoParams(params);
			expect(window.history.pushState).toHaveBeenCalledWith(
				{},
				'',
				addRovoParamsToUrl(window.location.pathname, params),
			);
			expect(window.history.replaceState).not.toHaveBeenCalled();
		});

		it('should push the updated params when historyMode is push', () => {
			const params: RovoChatParams = { pathway: 'chat' };
			updatePageRovoParams(params, { historyMode: 'push' });
			expect(window.history.pushState).toHaveBeenCalledWith(
				{},
				'',
				addRovoParamsToUrl(window.location.pathname, params),
			);
			expect(window.history.replaceState).not.toHaveBeenCalled();
		});

		it('should replace the updated params when historyMode is replace', () => {
			failGate('rovo_chat_preserve_host_route_on_cleanup');
			const params: RovoChatParams = { conversationId: undefined };
			updatePageRovoParams(params, { historyMode: 'replace' });
			expect(window.history.replaceState).toHaveBeenCalledWith(
				{},
				'',
				addRovoParamsToUrl(window.location.pathname, params),
			);
			expect(window.history.pushState).not.toHaveBeenCalled();
		});

		describe('with rovo_chat_url_param_fixes enabled', () => {
			const setCurrentUrl = (url: string) => jsdom.reconfigure({ url });

			beforeEach(() => {
				passGate('rovo_chat_url_param_fixes');
			});

			afterEach(() => {
				setCurrentUrl('http://example.com');
			});

			it.each([false, true])(
				'consumes lowercase launch keys with host-route cleanup enabled: %s',
				(preserveHostRoute) => {
					(preserveHostRoute ? passGate : failGate)('rovo_chat_preserve_host_route_on_cleanup');
					const hostQuery =
						'prompt=host&filter=a%20b&?rovoChatprompt=keep&rovoChatTriggeropen=keep';
					setCurrentUrl(
						`http://example.com/chat?${hostQuery}&rovoChatprompt=old&%72ovoChatprompt=new&rovoChattriggerOpen=true#here`,
					);
					expect(getRovoParams().prompt).toBe('new');

					updatePageRovoParams(
						{ prompt: undefined, triggerOpen: undefined },
						{ historyMode: 'replace' },
					);

					const expected = `/chat?${hostQuery}#here`;
					expect(window.history.replaceState).toHaveBeenCalledWith(
						window.history.state,
						'',
						expected,
					);
					setCurrentUrl(`http://example.com${expected}`);
					expect(getRovoParams()).toEqual({ triggeropen: 'keep' });
				},
			);

			it.each(['push', 'replace'] as const)(
				'clears only the consumed prompt on the current host entry in %s mode',
				(historyMode) => {
					passGate('rovo_chat_preserve_host_route_on_cleanup');
					const route = '/issues?jql=a%20b&rovoChatConversationId=active&rovoChatTriggerOpen=true';
					const state = { key: 'host-router-key' };
					setCurrentUrl(`http://example.com${route}&rovoChatPrompt=hello#details`);
					Object.defineProperty(window.history, 'state', { configurable: true, value: state });
					try {
						updatePageRovoParams({ prompt: undefined }, { historyMode });
						expect(window.history.replaceState).toHaveBeenCalledWith(state, '', route + '#details');
						setCurrentUrl('http://example.com/other?rovoChatTriggerOpen=true');
						updatePageRovoParams({ prompt: undefined }, { historyMode });
						expect(window.history.replaceState).toHaveBeenCalledTimes(1);
						expect(window.history.pushState).not.toHaveBeenCalled();
					} finally {
						Reflect.deleteProperty(window.history, 'state');
					}
				},
			);

			it('keeps other query parameters and the hash when removing a Chat parameter', () => {
				setCurrentUrl(
					'http://example.com/wiki/spaces?atlOrigin=abc123&cloudId=site-1&rovoChatPrompt=hello#comments',
				);

				updatePageRovoParams({ prompt: undefined }, { historyMode: 'replace' });

				expect(window.history.replaceState).toHaveBeenCalledWith(
					window.history.state,
					'',
					'/wiki/spaces?atlOrigin=abc123&cloudId=site-1#comments',
				);
			});

			it('removes only the named Chat parameters and keeps unread ones', () => {
				setCurrentUrl(
					'http://example.com/chat?rovoChatPathway=chat&rovoChatPrompt=hello&rovoChatInsertPrompt=highlight-action&rovoChatTriggerOpen=true&rovoChatCloudId=site-1',
				);

				updatePageRovoParams(
					{ prompt: undefined, insertPrompt: undefined },
					{ historyMode: 'replace' },
				);

				expect(window.history.replaceState).toHaveBeenCalledWith(
					window.history.state,
					'',
					'/chat?rovoChatPathway=chat&rovoChatTriggerOpen=true&rovoChatCloudId=site-1',
				);
			});

			it('keeps the encoding of untouched parameters unchanged', () => {
				setCurrentUrl(
					'http://example.com/chat?q=a+b%20c&&flag&?rovoChatConversationId=keep&rovoChatConversationId=123&next=%2Fhome&',
				);

				updatePageRovoParams({ conversationId: undefined }, { historyMode: 'replace' });

				expect(window.history.replaceState).toHaveBeenCalledWith(
					window.history.state,
					'',
					'/chat?q=a+b%20c&&flag&?rovoChatConversationId=keep&next=%2Fhome&',
				);
			});

			it('does not add the pathname as a query key when the last parameter is removed', () => {
				setCurrentUrl('http://example.com/chat?rovoChatConversationId=123');

				updatePageRovoParams({ conversationId: undefined }, { historyMode: 'replace' });

				expect(window.history.replaceState).toHaveBeenCalledWith(window.history.state, '', '/chat');
			});

			it('replaces a Chat parameter value and keeps the rest of the URL when pushing', () => {
				setCurrentUrl(
					'http://example.com/wiki/pages/1?atlOrigin=abc123&rovoChatConversationId=old#heading',
				);

				updatePageRovoParams({ pathway: 'chat', conversationId: 'new' });

				expect(window.history.pushState).toHaveBeenCalledWith(
					{},
					'',
					'/wiki/pages/1?atlOrigin=abc123&rovoChatPathway=chat&rovoChatConversationId=new#heading',
				);
				expect(window.history.replaceState).not.toHaveBeenCalled();
			});

			it('retains the router state when replacing a preview with host-route cleanup disabled', () => {
				failGate('rovo_chat_preserve_host_route_on_cleanup');
				const state = { key: 'wiki-route', position: 3 };
				Object.defineProperty(window.history, 'state', { configurable: true, value: state });
				try {
					setCurrentUrl(
						'http://example.com/chat?filter=a%20b&rovoChatMessageIdSelectedForPreview=m#here',
					);
					updatePageRovoParams(
						{ messageIdSelectedForPreview: undefined },
						{ historyMode: 'replace' },
					);
					expect(window.history.replaceState).toHaveBeenCalledWith(
						state,
						'',
						'/chat?filter=a%20b#here',
					);
					expect(window.history.pushState).not.toHaveBeenCalled();
				} finally {
					Reflect.deleteProperty(window.history, 'state');
				}
			});

			it('replaces history when historyMode is replace', () => {
				setCurrentUrl('http://example.com/chat?atlOrigin=abc123&rovoChatConversationId=123');

				updatePageRovoParams({ conversationId: undefined }, { historyMode: 'replace' });

				expect(window.history.replaceState).toHaveBeenCalledWith(
					window.history.state,
					'',
					'/chat?atlOrigin=abc123',
				);
				expect(window.history.pushState).not.toHaveBeenCalled();
			});

			describe('conversation context', () => {
				const linkedUrl =
					'http://example.com/wiki/spaces?atlOrigin=a%20b&rovoChatPathway=chat&rovoChatConversationId=linked-conversation&rovoChatAgentId=agent-a&rovoChatRovoJourneyId=journey-a&rovoChatTriggerOpen=true#comments';

				it('drops stale launch inputs and preserves the host URL when opening another conversation', () => {
					const route = '/wiki?filter=a%20b&rovoChatCloudId=site';
					const launch =
						'rovoChatConversationId=old&rovoChatPrompt=50%25&rovoChatInsertPrompt=highlight-action&rovoChatStagingAreaOpen=true&rovoChatMessageIdSelectedForPreview=old-message&rovoChatInvocationIdSelectedForPreview=old-invocation&rovoChatInitiator=old&rovoChatPromptLibraryOpen=true&rovoChatSearchQuery=old';
					setCurrentUrl(`http://example.com${route}&${launch}#anchor`);

					updatePageRovoParams({ pathway: 'chat', conversationId: 'new' });
					const updated = jest.mocked(window.history.pushState).mock.calls[0][2];
					expect(updated).toBe(route + '&rovoChatPathway=chat&rovoChatConversationId=new#anchor');
					expect(getRovoParams('http://example.com' + updated)).toEqual({
						cloudId: 'site',
						pathway: 'chat',
						conversationId: 'new',
					});
				});

				it('clears the previous agent and journey when switching conversations', () => {
					setCurrentUrl(linkedUrl);

					updatePageRovoParams({ pathway: 'chat', conversationId: 'second-conversation' });

					expect(window.history.pushState).toHaveBeenCalledWith(
						{},
						'',
						'/wiki/spaces?atlOrigin=a%20b&rovoChatPathway=chat&rovoChatConversationId=second-conversation#comments',
					);
				});

				it.each([
					{ prompt: 'new draft', messageIdSelectedForPreview: 'new-message' },
					{ agentId: 'agent-b' },
					{ rovoJourneyId: 'journey-b' },
					{ agentId: 'agent-b', rovoJourneyId: 'journey-b', triggerOpen: true },
				])('uses explicitly supplied context %p for the new conversation', (context) => {
					setCurrentUrl(linkedUrl);

					updatePageRovoParams({ conversationId: 'second-conversation', ...context });

					expect(window.history.pushState).toHaveBeenCalledWith(
						{},
						'',
						`/wiki/spaces?atlOrigin=a%20b&rovoChatPathway=chat&${encodeRovoParams({
							conversationId: 'second-conversation',
							...context,
						})}#comments`,
					);
				});

				it.each([
					'rovoChatConversationId=linked-conversation',
					'rovoChatConversationId=linked%252Dconversation',
					'rovoChatConversationId=older-conversation&rovoChatConversationId=linked-conversation',
					'rovoChatConversationId=older-conversation&rovoChatconversationId=linked-conversation',
					'rovoChatconversationId=older-conversation&rovoChatConversationId=linked-conversation',
				])('keeps context when retaining the same conversation from %s', (conversationParam) => {
					setCurrentUrl(
						`http://example.com/chat?${conversationParam}&rovoChatAgentId=agent-a&rovoChatRovoJourneyId=journey-a`,
					);

					updatePageRovoParams({ conversationId: 'linked-conversation' });

					expect(window.history.pushState).toHaveBeenCalledWith(
						{},
						'',
						'/chat?rovoChatAgentId=agent-a&rovoChatRovoJourneyId=journey-a&rovoChatConversationId=linked-conversation',
					);
				});

				it('clears unbound context when an opener assigns the first conversation ID', () => {
					setCurrentUrl(
						'http://example.com/chat?rovoChatAgentId=agent-a&rovoChatRovoJourneyId=journey-a',
					);

					updatePageRovoParams({ conversationId: 'first-conversation' });

					expect(window.history.pushState).toHaveBeenCalledWith(
						{},
						'',
						'/chat?rovoChatConversationId=first-conversation',
					);
				});

				it('keeps context when updating an unrelated parameter', () => {
					setCurrentUrl(linkedUrl);

					updatePageRovoParams({ promptLibraryOpen: undefined });

					expect(window.history.pushState).toHaveBeenCalledWith(
						{},
						'',
						linkedUrl.replace('http://example.com', ''),
					);
				});

				it('clears context when removing the conversation ID', () => {
					setCurrentUrl(linkedUrl);

					updatePageRovoParams({ conversationId: undefined }, { historyMode: 'replace' });

					expect(window.history.replaceState).toHaveBeenCalledWith(
						window.history.state,
						'',
						'/wiki/spaces?atlOrigin=a%20b&rovoChatPathway=chat#comments',
					);
				});

				it.each(['linked-conversation', 'malformed%25'])(
					'can switch from %s despite malformed URL values',
					(conversationId) => {
						setCurrentUrl(
							`http://example.com/chat?rovoChatConversationId=${conversationId}&rovoChatPrompt=malformed%25&rovoChatAgentId=agent-a&rovoChatRovoJourneyId=journey-a`,
						);

						updatePageRovoParams({ conversationId: 'second-conversation' });

						expect(window.history.pushState).toHaveBeenCalledWith(
							{},
							'',
							'/chat?rovoChatConversationId=second-conversation',
						);
					},
				);
			});
		});

		describe('with rovo_chat_url_param_fixes disabled', () => {
			beforeEach(() => {
				failGate('rovo_chat_url_param_fixes');
			});

			afterEach(() => {
				jsdom.reconfigure({ url: 'http://example.com' });
			});

			it('keeps rebuilding the URL from the pathname only', () => {
				jsdom.reconfigure({
					url: 'http://example.com/chat?atlOrigin=abc123&rovoChatConversationId=123#comments',
				});

				updatePageRovoParams({ conversationId: undefined }, { historyMode: 'replace' });

				expect(window.history.replaceState).toHaveBeenCalledWith({}, '', '/chat?%2Fchat=&');
			});
		});
	});

	describe('addRovoParamsToUrl', () => {
		it('should add the params to the URL', () => {
			const url = 'http://example.com/test';
			const params: RovoChatParams = { pathway: 'chat' };
			const newUrl = addRovoParamsToUrl(url, params);
			expect(newUrl).toEqual(`${url}?rovoChatPathway=chat`);
		});

		it('should update the params in the URL', () => {
			const url = 'http://example.com/test?existing=param';
			const params: RovoChatParams = { pathway: 'chat' };
			const newUrl = addRovoParamsToUrl(url, params);
			expect(newUrl).toEqual(`${url}&rovoChatPathway=chat`);
		});

		it('should update existing rovo params', () => {
			const url = `http://example.com/test?rovoChatPathway=chat`;
			const params: RovoChatParams = { pathway: 'agents-create', agentId: '123' };
			const newUrl = addRovoParamsToUrl(url, params);
			expect(newUrl).toEqual(
				`http://example.com/test?rovoChatPathway=agents-create&rovoChatAgentId=123`,
			);
		});

		it('should add search handoff params using the shared rovoChat prefix', () => {
			const url = 'http://example.com/test';
			const params: RovoChatParams = {
				rovoJourneyId: 'journey-123',
				searchQuery: 'quarterly planning & goals',
			};

			expect(addRovoParamsToUrl(url, params)).toEqual(
				`${url}?rovoChatRovoJourneyId=journey-123&rovoChatSearchQuery=quarterly%20planning%20%26%20goals`,
			);
		});

		describe('with an existing non-boolean value for a boolean param', () => {
			const url = 'http://example.com/x?rovoChatTriggerOpen=banana';

			it('keeps the raw value with rovo_chat_strict_boolean_url_params off', () => {
				failGate('rovo_chat_strict_boolean_url_params');
				expect(addRovoParamsToUrl(url, {})).toEqual(url);
			});

			it('rewrites the value as false with rovo_chat_strict_boolean_url_params on', () => {
				passGate('rovo_chat_strict_boolean_url_params');
				expect(addRovoParamsToUrl(url, {})).toEqual(
					'http://example.com/x?rovoChatTriggerOpen=false',
				);
			});
		});
	});

	describe('value decoding', () => {
		const SINGLE_DECODE_GATE = 'rovo_chat_params_single_decode';
		const BASE_URL = 'http://example.com/wiki/home';

		// The gate is checked only when the second decode fails, so these values read the same with the
		// gate on or off and do not evaluate it.
		describe('when the value decodes a second time', () => {
			it('reads + as a space and %2B as a literal plus', () => {
				expect(getRovoParams(`${BASE_URL}?rovoChatPrompt=C%2B%2B+tips`)).toEqual({
					prompt: 'C++ tips',
				});
			});

			// The campaign link contract decodes a second time when the first result still holds a
			// valid percent-encoded sequence, so live links that were encoded twice keep working.
			it('decodes a value that was encoded twice', () => {
				expect(
					getRovoParams(
						`${BASE_URL}?rovoChatPrompt=${encodeURIComponent(
							encodeURIComponent('café & 50% off'),
						)}`,
					),
				).toEqual({ prompt: 'café & 50% off' });
			});

			it.each([
				['plus signs', 'C++ & 1+1=2'],
				['unicode', 'Résumé ✓ 日本語 🚀'],
			])('round-trips a prompt with %s through addRovoParamsToUrl', (_, prompt) => {
				const url = addRovoParamsToUrl(`${BASE_URL}?existing=param`, {
					pathway: 'chat',
					prompt,
				});

				expect(getRovoParams(url)).toEqual({ pathway: 'chat', prompt });
			});
		});

		// Known limitation, not desired behavior. The gate only changes values whose second decode
		// throws, so these read the same with the gate on or off. The gate is never read on this path,
		// which is why these tests cannot force it: mock-gates fails a test that forces an unread gate.
		// encodeRovoParams encodes once, so a prompt such as "100%20off" is written as "100%2520off",
		// and the second decode turns it into "100 off".
		describe('known limitation: a value whose first decode leaves a valid escape sequence', () => {
			it.each([
				['100%2520off', '100 off'],
				['use%20%2520', 'use  '],
			])('still decodes %p a second time as %p', (encoded, expected) => {
				expect(getRovoParams(`${BASE_URL}?rovoChatPrompt=${encoded}`)).toEqual({
					prompt: expected,
				});
			});

			it('changes a prompt with %20 in it on a round trip through addRovoParamsToUrl', () => {
				const url = addRovoParamsToUrl(BASE_URL, { prompt: '100%20off' });

				expect(url).toEqual(`${BASE_URL}?rovoChatPrompt=100%2520off`);
				expect(getRovoParams(url)).toEqual({ prompt: '100 off' });
			});
		});

		describe('when the single decode gate is on', () => {
			beforeEach(() => {
				passGate(SINGLE_DECODE_GATE);
			});

			it('keeps every param when the prompt contains a literal percent sign', () => {
				expect(
					getRovoParams(`${BASE_URL}?rovoChatCloudId=cloud-1&rovoChatPrompt=50%25%20off`),
				).toEqual({ cloudId: 'cloud-1', prompt: '50% off' });
			});

			it('keeps a percent sign followed by hex digits that do not decode', () => {
				expect(getRovoParams(`${BASE_URL}?rovoChatPrompt=100%25ab`)).toEqual({
					prompt: '100%ab',
				});
			});

			it('keeps a bare percent sign in a unicode prompt', () => {
				expect(
					getRovoParams(`${BASE_URL}?rovoChatPrompt=${encodeURIComponent('Résumé 50 % ✓ 日本語')}`),
				).toEqual({ prompt: 'Résumé 50 % ✓ 日本語' });
			});

			it.each([
				['a literal percent sign', '50% off'],
				['a percent sign before hex digits that do not decode', '100%ab'],
			])('round-trips a prompt with %s through addRovoParamsToUrl', (_, prompt) => {
				const url = addRovoParamsToUrl(`${BASE_URL}?existing=param`, {
					pathway: 'chat',
					prompt,
				});

				expect(getRovoParams(url)).toEqual({ pathway: 'chat', prompt });
			});

			it('round-trips an encodeRovoParams string passed back through addRovoParamsToUrl', () => {
				const prompt = '50% off, café ✓';
				const url = addRovoParamsToUrl(
					`https://home.atlassian.com/chat?${encodeRovoParams({ pathway: 'chat', prompt })}`,
					{ cloudId: 'cloud-1' },
				);

				expect(getRovoParams(url)).toEqual({ pathway: 'chat', prompt, cloudId: 'cloud-1' });
			});

			it('keeps existing params in the URL when they contain a literal percent sign', () => {
				expect(
					addRovoParamsToUrl(`${BASE_URL}?rovoChatPrompt=50%25%20off`, { cloudId: 'cloud-1' }),
				).toEqual(`${BASE_URL}?rovoChatPrompt=50%25%20off&rovoChatCloudId=cloud-1`);
			});
		});

		describe('when the single decode gate is off', () => {
			beforeEach(() => {
				failGate(SINGLE_DECODE_GATE);
			});

			it('keeps the legacy behavior of dropping every param on a literal percent sign', () => {
				expect(
					getRovoParams(`${BASE_URL}?rovoChatTriggerOpen=true&rovoChatPrompt=50%25%20off`),
				).toEqual({});
			});

			it('keeps the legacy behavior of throwing when building a link from such a prompt', () => {
				expect(() =>
					addRovoParamsToUrl(`${BASE_URL}?rovoChatPrompt=50%25%20off`, { cloudId: 'cloud-1' }),
				).toThrow(URIError);
			});
		});
	});

	describe('getListOfRovoParams', () => {
		it('should return a list of all rovoChat params', () => {
			const params = getListOfRovoParams();
			expect(params).toEqual([
				'rovoChatPathway',
				'rovoChatAgentId',
				'rovoChatConversationId',
				'rovoChatPrompt',
				'rovoChatCloudId',
				'rovoChatTriggerOpen',
				'rovoChatInsertPrompt',
				'rovoChatStagingAreaOpen',
				'rovoChatMessageIdSelectedForPreview',
				'rovoChatInvocationIdSelectedForPreview',
				'rovoChatPromptLibraryOpen',
				'rovoChatRovoJourneyId',
				'rovoChatSearchQuery',
				'rovoChatSpaceId',
				'rovoChatInitiator',
				'rovoChatSurface',
			]);
		});

		it('keeps the original resourceRouterQuery predicates in order', () => {
			const params = getListOfRovoParams({ resourceRouterQuery: true });
			expect(params).toEqual([
				'rovoChatPathway!=false',
				'rovoChatAgentId!=false',
				'rovoChatConversationId!=false',
				'rovoChatPrompt!=false',
				'rovoChatCloudId!=false',
				'rovoChatTriggerOpen!=false',
				'rovoChatInsertPrompt!=false',
				'rovoChatStagingAreaOpen!=false',
				'rovoChatMessageIdSelectedForPreview!=false',
				'rovoChatInvocationIdSelectedForPreview!=false',
				'rovoChatPromptLibraryOpen!=false',
				'rovoChatRovoJourneyId!=false',
				'rovoChatSearchQuery!=false',
			]);
		});
	});
});

describe('Prefix manipulation functions', () => {
	describe('addPrefix', () => {
		it('should add prefix with camel case', () => {
			const param = 'testParam';
			const result = addPrefix(param as ValidParam);
			expect(result).toBe(`${ROVO_PARAM_PREFIX}TestParam`);
		});
	});

	describe('removePrefix', () => {
		it('should remove prefix with camel case', () => {
			const param = `${ROVO_PARAM_PREFIX}TestParam`;
			const result = removePrefix(param);
			expect(result).toBe('testParam');
		});
	});
});

describe('String manipulation functions', () => {
	describe('firstCharUpper', () => {
		it('should uppercase the first character of a string', () => {
			expect(firstCharUpper('hello')).toBe('Hello');
		});

		it('should return an empty string if input is empty', () => {
			expect(firstCharUpper('')).toBe('');
		});

		it('should handle single character strings', () => {
			expect(firstCharUpper('a')).toBe('A');
		});

		it('should not change the rest of the string', () => {
			expect(firstCharUpper('hello world')).toBe('Hello world');
		});
	});

	describe('firstCharLower', () => {
		it('should lowercase the first character of a string', () => {
			expect(firstCharLower('Hello')).toBe('hello');
		});

		it('should return an empty string if input is empty', () => {
			expect(firstCharLower('')).toBe('');
		});

		it('should handle single character strings', () => {
			expect(firstCharLower('A')).toBe('a');
		});

		it('should not change the rest of the string', () => {
			expect(firstCharLower('Hello World')).toBe('hello World');
		});
	});
});
