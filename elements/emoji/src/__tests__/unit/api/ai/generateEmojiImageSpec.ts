import { generateEmojiImage } from '../../../../api/ai/generateEmojiImage';

const okResponse = (body: unknown): Response =>
	({
		ok: true,
		status: 200,
		json: async () => body,
	}) as unknown as Response;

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

		const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
		expect(url).toContain('/ai-feature/confluence-header-image-generation');
		expect(init.method).toBe('POST');
		// required convo-ai headers
		const headers = init.headers as Record<string, string>;
		expect(headers['X-Experience-Id']).toBe('confluence-ai-first-creation');
		expect(headers['X-Product']).toBe('confluence');

		const body = JSON.parse(init.body as string);
		expect(body.ai_feature_input.contentId).toBe('content-1');
		expect(body.ai_feature_input.useRawPrompt).toBe(false);
		expect(body.ai_feature_input.theme).toBe('emoji');
		expect(body.ai_feature_input.aspectRatio).toBe('1:1');
		expect(body.ai_feature_input.adfContent).toBe('a cat wearing a hard hat');
	});

	it('throws when the response is not ok', async () => {
		fetchSpy.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) } as Response);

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

		const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
		expect(url).toBe('/gateway/api/assist/api/ai/v2/ai-feature/confluence-header-image-generation');
		expect((init.headers as Record<string, string>)['content-type']).toBe(
			'application/json;charset=UTF-8',
		);
		expect(JSON.parse(init.body as string)).toEqual({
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

		const [, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
		expect(JSON.parse(init.body as string).ai_feature_input.adfContent).toBe('a  happy   dog');
	});

	it('returns an undefined mediaFileId when the backend only returns image data', async () => {
		fetchSpy.mockResolvedValue(okResponse({ ai_feature_output: { imageData: 'BASE64DATA' } }));

		const result = await generateEmojiImage({ contentId: 'c', prompt: 'rocket' });

		expect(result).toEqual({ imageData: 'BASE64DATA', mediaFileId: undefined });
	});

	it('does not read the body of a failed response', async () => {
		const json = jest.fn(async () => ({ ai_feature_output: { imageData: 'BASE64DATA' } }));
		fetchSpy.mockResolvedValue({ ok: false, status: 429, json } as unknown as Response);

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
		fetchSpy.mockResolvedValue({
			ok: true,
			status: 200,
			json: async () => {
				throw parseError;
			},
		} as unknown as Response);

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
