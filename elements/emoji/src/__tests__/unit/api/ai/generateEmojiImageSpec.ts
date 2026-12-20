import { generateEmojiImage } from '../../../../api/ai/generateEmojiImage';

const okResponse = (body: unknown): Response => new Response(JSON.stringify(body));

function getRequestBody(init: RequestInit | undefined): unknown {
	if (typeof init?.body !== 'string') {
		throw new Error('Expected a JSON string in the request body');
	}
	return JSON.parse(init.body);
}

describe('generateEmojiImage', () => {
	let fetchSpy: jest.SpiedFunction<typeof fetch>;

	beforeEach(() => {
		fetchSpy = jest.spyOn(global, 'fetch');
	});

	afterEach(() => {
		fetchSpy.mockRestore();
	});

	it('posts the trimmed prompt with the emoji theme and returns imageData + mediaFileId', async () => {
		fetchSpy.mockResolvedValue(
			okResponse({
				ai_feature_output: { mediaFileId: 'file-123', imageData: 'BASE64DATA' },
			}),
		);

		const result = await generateEmojiImage({
			contentId: 'content-1',
			prompt: '  a cat wearing a hard hat  ',
		});

		expect(result).toEqual({ imageData: 'BASE64DATA', mediaFileId: 'file-123' });
		expect(fetchSpy).toHaveBeenCalledTimes(1);

		// @ts-expect-error - TS2488 - Value may be undefined.
		const [url, init] = fetchSpy.mock.calls[0];
		expect(url).toContain('/ai-feature/confluence-header-image-generation');
		expect(init?.method).toBe('POST');
		// required convo-ai headers
		const headers = new Headers(init?.headers);
		expect(headers.get('X-Experience-Id')).toBe('confluence-ai-first-creation');
		expect(headers.get('X-Product')).toBe('confluence');

		expect(getRequestBody(init)).toEqual(
			expect.objectContaining({
				ai_feature_input: {
					contentId: 'content-1',
					useRawPrompt: false,
					theme: 'emoji',
					aspectRatio: '1:1',
					adfContent: 'a cat wearing a hard hat',
				},
			}),
		);
	});

	it('throws when the response is not ok', async () => {
		fetchSpy.mockResolvedValue(new Response('{}', { status: 500 }));

		await expect(generateEmojiImage({ contentId: 'c', prompt: 'rocket' })).rejects.toThrow('500');
	});

	it('throws on a body-level error returned with 200 OK', async () => {
		fetchSpy.mockResolvedValue(
			okResponse({
				ai_feature_output: { error: { error_message: 'blocked by moderation' } },
			}),
		);

		await expect(generateEmojiImage({ contentId: 'c', prompt: 'rocket' })).rejects.toThrow(
			'blocked by moderation',
		);
	});

	it('throws when no image data is returned', async () => {
		fetchSpy.mockResolvedValue(okResponse({ ai_feature_output: { mediaFileId: 'x' } }));

		await expect(generateEmojiImage({ contentId: 'c', prompt: 'rocket' })).rejects.toThrow(
			'did not return image data',
		);
	});

	it('throws when there is no ai_feature_output envelope', async () => {
		fetchSpy.mockResolvedValue(okResponse({}));

		await expect(generateEmojiImage({ contentId: 'c', prompt: 'rocket' })).rejects.toThrow(
			'no content',
		);
	});

	it('sends a JSON request to the header image generation endpoint', async () => {
		fetchSpy.mockResolvedValue(okResponse({ ai_feature_output: { imageData: 'BASE64DATA' } }));

		await generateEmojiImage({ contentId: 'content-1', prompt: 'rocket' });

		// @ts-expect-error - TS2488 - Value may be undefined.
		const [url, init] = fetchSpy.mock.calls[0];
		expect(url).toBe('/gateway/api/assist/api/ai/v2/ai-feature/confluence-header-image-generation');
		expect(new Headers(init?.headers).get('content-type')).toBe('application/json;charset=UTF-8');
		expect(getRequestBody(init)).toEqual({
			ai_feature_input: {
				adfContent: 'rocket',
				contentId: 'content-1',
				useRawPrompt: false,
				theme: 'emoji',
				aspectRatio: '1:1',
			},
		});
	});

	it('keeps whitespace inside the prompt and only trims the ends', async () => {
		fetchSpy.mockResolvedValue(okResponse({ ai_feature_output: { imageData: 'BASE64DATA' } }));

		await generateEmojiImage({ contentId: 'c', prompt: '\n\t a  happy   dog \n' });

		// @ts-expect-error - TS2488 - Value may be undefined.
		const [, init] = fetchSpy.mock.calls[0];
		expect(getRequestBody(init)).toMatchObject({
			ai_feature_input: { adfContent: 'a  happy   dog' },
		});
	});

	it('returns an undefined mediaFileId when the backend only returns image data', async () => {
		fetchSpy.mockResolvedValue(okResponse({ ai_feature_output: { imageData: 'BASE64DATA' } }));

		const result = await generateEmojiImage({ contentId: 'c', prompt: 'rocket' });

		expect(result).toEqual({ imageData: 'BASE64DATA', mediaFileId: undefined });
	});

	it('does not read the body of a failed response', async () => {
		const response = new Response('{}', { status: 429 });
		const json = jest.spyOn(response, 'json');
		fetchSpy.mockResolvedValue(response);

		await expect(generateEmojiImage({ contentId: 'c', prompt: 'rocket' })).rejects.toThrow(
			'Emoji image generation failed with status 429',
		);
		expect(json).not.toHaveBeenCalled();
	});

	it('rejects with the network error when the request itself fails', async () => {
		const networkError = new TypeError('Failed to fetch');
		fetchSpy.mockRejectedValue(networkError);

		await expect(generateEmojiImage({ contentId: 'c', prompt: 'rocket' })).rejects.toBe(
			networkError,
		);
	});

	it('rejects when the response body cannot be parsed', async () => {
		const parseError = new SyntaxError('Unexpected token < in JSON');
		const response = new Response('<');
		jest.spyOn(response, 'json').mockRejectedValue(parseError);
		fetchSpy.mockResolvedValue(response);

		await expect(generateEmojiImage({ contentId: 'c', prompt: 'rocket' })).rejects.toBe(parseError);
	});

	it('throws when the response body is null', async () => {
		fetchSpy.mockResolvedValue(okResponse(null));

		await expect(generateEmojiImage({ contentId: 'c', prompt: 'rocket' })).rejects.toThrow(
			'Emoji image generation returned no content',
		);
	});

	it('falls back to the error reason when a body-level error has no message', async () => {
		fetchSpy.mockResolvedValue(
			okResponse({
				ai_feature_output: { error: { error_reason: 'RATE_LIMITED' } },
			}),
		);

		await expect(generateEmojiImage({ contentId: 'c', prompt: 'rocket' })).rejects.toThrow(
			'RATE_LIMITED',
		);
	});

	it('prefers the error message over the error reason', async () => {
		fetchSpy.mockResolvedValue(
			okResponse({
				ai_feature_output: {
					error: { error_message: 'blocked by moderation', error_reason: 'MODERATION' },
				},
			}),
		);

		await expect(generateEmojiImage({ contentId: 'c', prompt: 'rocket' })).rejects.toThrow(
			new Error('blocked by moderation'),
		);
	});

	it('throws a generic error when a body-level error has no details', async () => {
		fetchSpy.mockResolvedValue(okResponse({ ai_feature_output: { error: {} } }));

		await expect(generateEmojiImage({ contentId: 'c', prompt: 'rocket' })).rejects.toThrow(
			new Error('Emoji image generation failed'),
		);
	});

	it('throws the body-level error even when image data is also returned', async () => {
		fetchSpy.mockResolvedValue(
			okResponse({
				ai_feature_output: {
					imageData: 'BASE64DATA',
					error: { error_message: 'blocked by moderation' },
				},
			}),
		);

		await expect(generateEmojiImage({ contentId: 'c', prompt: 'rocket' })).rejects.toThrow(
			'blocked by moderation',
		);
	});

	it('throws when the returned image data is empty', async () => {
		fetchSpy.mockResolvedValue(
			okResponse({ ai_feature_output: { imageData: '', mediaFileId: 'file-123' } }),
		);

		await expect(generateEmojiImage({ contentId: 'c', prompt: 'rocket' })).rejects.toThrow(
			'did not return image data',
		);
	});
});
