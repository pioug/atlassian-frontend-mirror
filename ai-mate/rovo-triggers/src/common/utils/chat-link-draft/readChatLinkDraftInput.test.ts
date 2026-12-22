import { readChatLinkDraftInput } from './readChatLinkDraftInput';

describe('readChatLinkDraftInput', () => {
	beforeEach(() => {
		window.history.replaceState(null, '', '/wiki/home?existing=1');
	});

	it('reads the typed fields', () => {
		expect(readChatLinkDraftInput({ prompt: 'Summarize my week', surface: 'mini-modal' })).toEqual({
			prompt: 'Summarize my week',
			surface: 'mini-modal',
		});
	});

	it('keeps only the link fields of a typed call', () => {
		expect(
			readChatLinkDraftInput({
				prompt: 'Summarize my week',
				conversationId: 'conversation-1',
				agentId: 'agent-1',
				autoSend: true,
			}),
		).toEqual({ prompt: 'Summarize my week' });
	});

	it('ignores an unsupported surface and keeps the prompt', () => {
		expect(readChatLinkDraftInput({ prompt: 'Summarize my week', surface: 'large-modal' })).toEqual(
			{ prompt: 'Summarize my week' },
		);
	});

	it.each([undefined, null, 'prompt', {}, { prompt: '' }, { prompt: '   ' }, { prompt: 42 }])(
		'rejects input without a prompt (%p)',
		(input) => {
			expect(readChatLinkDraftInput(input)).toBeUndefined();
		},
	);

	it('rejects a prompt Chat would drop from the link', () => {
		expect(readChatLinkDraftInput({ prompt: 'undefined' })).toBeUndefined();
		expect(
			readChatLinkDraftInput({ url: '?rovoChatPathway=chat&rovoChatPrompt=undefined' }),
		).toBeUndefined();
	});

	it('rejects a prompt that cannot be written into a link', () => {
		expect(readChatLinkDraftInput({ prompt: 'Summarize \uD800 my week' })).toBeUndefined();
	});

	it.each([
		'',
		'   ',
		'#section',
		'#section?x=1',
		'#section?rovoChatPathway=chat&rovoChatPrompt=x',
		'/wiki/other',
		'https://example.atlassian.net/wiki/home',
	])("does not pick up the page's own launch from a URL without a query (%p)", (url) => {
		window.history.replaceState(
			null,
			'',
			'/wiki/home?rovoChatPathway=chat&rovoChatPrompt=An+earlier+launch',
		);

		expect(readChatLinkDraftInput({ url })).toBeUndefined();
	});

	it('reads a button URL with the direct-link reader and ignores fields beside it', () => {
		expect(
			readChatLinkDraftInput({
				url: 'https://example.atlassian.net/wiki/home?rovoChatTriggerOpen=true&rovoChatPathway=chat&rovoChatSurface=mini-modal&rovoChatPrompt=Summarize%20my%20week',
				prompt: 'A different prompt',
				surface: 'sidebar',
			}),
		).toEqual({ prompt: 'Summarize my week', surface: 'mini-modal' });
	});

	it("keeps a button URL's origin, as written", () => {
		expect(
			readChatLinkDraftInput({
				url: '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Plan+my+week&atlOrigin=eyJpIjoiYWJjIiwicCI6ImMifQ',
			}),
		).toEqual({ prompt: 'Plan my week', atlOrigin: 'eyJpIjoiYWJjIiwicCI6ImMifQ' });
	});

	it('takes the first origin of a repeated key, as origin tracing does', () => {
		expect(
			readChatLinkDraftInput({
				url: '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Plan+my+week&atlOrigin=first&atlOrigin=last',
			}),
		).toEqual({ prompt: 'Plan my week', atlOrigin: 'first' });
	});

	it.each([
		['is empty', ''],
		['is not URL-safe base64', 'https%3A%2F%2Fevil.example'],
		['is too long', 'a'.repeat(257)],
	])('drops an origin that %s and keeps the prompt', (_, atlOrigin) => {
		expect(
			readChatLinkDraftInput({
				url: `/wiki/home?rovoChatPathway=chat&rovoChatPrompt=Plan+my+week&atlOrigin=${atlOrigin}`,
			}),
		).toEqual({ prompt: 'Plan my week' });
	});

	it('does not take an origin from the current page', () => {
		window.history.replaceState(null, '', '/wiki/home?atlOrigin=page');

		expect(
			readChatLinkDraftInput({ url: '?rovoChatPathway=chat&rovoChatPrompt=Plan+my+week' }),
		).toEqual({ prompt: 'Plan my week' });
		expect(readChatLinkDraftInput({ prompt: 'Plan my week' })).toEqual({ prompt: 'Plan my week' });
	});

	it('takes the origin of a typed call from its input and drops an invalid one', () => {
		expect(readChatLinkDraftInput({ prompt: 'Plan my week', atlOrigin: 'typed' })).toEqual({
			prompt: 'Plan my week',
			atlOrigin: 'typed',
		});
		expect(
			readChatLinkDraftInput({ prompt: 'Plan my week', atlOrigin: 'https%3A%2F%2Fevil.example' }),
		).toEqual({ prompt: 'Plan my week' });
	});

	it('reads a URL relative to the current page', () => {
		expect(
			readChatLinkDraftInput({ url: '?rovoChatPathway=chat&rovoChatPrompt=Plan+my+week' }),
		).toEqual({ prompt: 'Plan my week' });
	});

	it('takes the last value of a repeated key, as a direct link does', () => {
		expect(
			readChatLinkDraftInput({
				url: '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=first&rovoChatPrompt=last',
			}),
		).toEqual({ prompt: 'last' });
	});

	it('keeps a literal percent sign in a URL prompt', () => {
		expect(
			readChatLinkDraftInput({ url: '/wiki/home?rovoChatPathway=chat&rovoChatPrompt=50%25+off' }),
		).toEqual({ prompt: '50% off' });
	});

	it.each([
		['is not a chat link', '/wiki/home?rovoChatPathway=agents-browse&rovoChatPrompt=hello'],
		['has no pathway', '/wiki/home?rovoChatPrompt=hello'],
		['has no prompt', '/wiki/home?rovoChatPathway=chat&rovoChatTriggerOpen=true'],
		['cannot be parsed', 'https://'],
	])('rejects a URL that %s', (_, url) => {
		expect(readChatLinkDraftInput({ url })).toBeUndefined();
	});

	it('rejects a URL that is not a string', () => {
		expect(readChatLinkDraftInput({ url: { href: '/wiki' }, prompt: 'hello' })).toBeUndefined();
	});

	it('reads a URL that only opens the skill browser as an empty draft', () => {
		expect(
			readChatLinkDraftInput({
				url: '/wiki/home?rovoChatPathway=chat&rovoChatSkill=:browse&rovoChatSurface=sidebar',
			}),
		).toEqual({ prompt: '', skill: ':browse', surface: 'sidebar' });
	});

	it('rejects a URL that names a skill and has no prompt', () => {
		expect(
			readChatLinkDraftInput({ url: '/wiki/home?rovoChatPathway=chat&rovoChatSkill=get-insights' }),
		).toBeUndefined();
	});

	it('still requires a prompt from typed fields that ask for the skill browser', () => {
		expect(readChatLinkDraftInput({ prompt: '', skill: ':browse' })).toBeUndefined();
	});
});
