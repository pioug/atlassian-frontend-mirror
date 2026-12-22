import { readChatLinkFields } from './readChatLinkFields';

describe('readChatLinkFields', () => {
	beforeEach(() => {
		window.history.replaceState(null, '', '/wiki/home?rovoChatPrompt=page');
	});

	it('reads a URL that names a skill and no prompt', () => {
		expect(
			readChatLinkFields({
				url: 'https://atlassian.com?rovoChatPathway=chat&rovoChatSkill=get-insights&rovoChatSurface=mini-modal',
			}),
		).toEqual({ skill: 'get-insights', surface: 'mini-modal' });
	});

	it('reads the prompt and join keys as the draft reader does', () => {
		expect(
			readChatLinkFields({
				url: 'https://atlassian.com?rovoChatPathway=chat&rovoChatPrompt=50%25+off&rovoChatCampaign=spring&atlOrigin=abc123',
			}),
		).toEqual({ prompt: '50% off', campaignId: 'spring', atlOrigin: 'abc123' });
	});

	it.each([
		['is empty', ''],
		['is blank', '+++'],
		['is dropped by Chat', 'undefined'],
	])('leaves out a prompt that %s', (_, prompt) => {
		expect(
			readChatLinkFields({
				url: `https://atlassian.com?rovoChatPathway=chat&rovoChatPrompt=${prompt}`,
			}),
		).toEqual({});
	});

	it.each([
		['is not a chat link', 'https://atlassian.com?rovoChatPrompt=hello'],
		['cannot be parsed', 'https://'],
		['is not a string', 42],
	])('rejects a URL that %s', (_, url) => {
		expect(readChatLinkFields({ url })).toBeUndefined();
	});

	it('reads a URL without the chat pathway when the caller says it is a Chat link', () => {
		expect(
			readChatLinkFields({
				url: 'https://atlassian.com?rovoChatPathway=agents&rovoChatPrompt=hello&rovoChatSurface=sidebar',
				isChatLink: true,
			}),
		).toEqual({ prompt: 'hello', surface: 'sidebar' });
		expect(readChatLinkFields({ url: 'https://', isChatLink: true })).toBeUndefined();
	});

	it.each([
		['a string', 'true'],
		['false', false],
	])('still needs the chat pathway when isChatLink is %s', (_, isChatLink) => {
		expect(
			readChatLinkFields({ url: 'https://atlassian.com?rovoChatPrompt=hello', isChatLink }),
		).toBeUndefined();
	});

	it('reads fields by name without a prompt', () => {
		expect(readChatLinkFields({ skill: ':browse', surface: 'sidebar', prompt: ' ' })).toEqual({
			skill: ':browse',
			surface: 'sidebar',
		});
	});
});
