import { isMediaApiUrl } from '../../../api/isMediaApiUrl';
import type { EmojiMeta, MediaApiToken } from '../../../types';

const mediaUrl = 'https://media.example.com/';

const mediaApiToken: MediaApiToken = {
	url: mediaUrl,
	clientId: 'client-id',
	jwt: 'jwt',
	collectionName: 'emoji-collection',
	expiresAt: 1234,
};

describe('isMediaApiUrl', () => {
	it('is true when the url starts with the media api token url', () => {
		expect(isMediaApiUrl(`${mediaUrl}file/abc/image`, { mediaApiToken })).toBe(true);
	});

	it('is true when the url is exactly the media api token url', () => {
		expect(isMediaApiUrl(mediaUrl, { mediaApiToken })).toBe(true);
	});

	it('is false when the url points at a different host', () => {
		expect(isMediaApiUrl('https://cdn.example.com/file/abc/image', { mediaApiToken })).toBe(false);
	});

	it('is false when the media api url only appears part way through the url', () => {
		expect(isMediaApiUrl(`https://proxy.example.com/?target=${mediaUrl}`, { mediaApiToken })).toBe(
			false,
		);
	});

	it('is false when the url is only a prefix of the media api url', () => {
		expect(isMediaApiUrl('https://media', { mediaApiToken })).toBe(false);
	});

	it('is false for an empty url', () => {
		expect(isMediaApiUrl('', { mediaApiToken })).toBe(false);
	});

	it('is case sensitive', () => {
		expect(isMediaApiUrl('HTTPS://MEDIA.EXAMPLE.COM/file', { mediaApiToken })).toBe(false);
	});

	it('is false when no meta is supplied', () => {
		expect(isMediaApiUrl(`${mediaUrl}file/abc/image`)).toBe(false);
		expect(isMediaApiUrl(`${mediaUrl}file/abc/image`, undefined)).toBe(false);
	});

	it('is false when the meta has no media api token', () => {
		const meta: EmojiMeta = { spriteSheets: {} };

		expect(isMediaApiUrl(`${mediaUrl}file/abc/image`, {})).toBe(false);
		expect(isMediaApiUrl(`${mediaUrl}file/abc/image`, meta)).toBe(false);
	});
});
