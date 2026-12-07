import 'es6-promise/auto'; // 'whatwg-fetch' needs a Promise polyfill
import fetchMock from 'fetch-mock/cjs/client';

import TokenManager, { EXPIRES_AT_LATENCY_IN_SECONDS } from '../../../../api/media/TokenManager';
import { defaultMediaApiToken, expiresAt, siteServiceConfig, siteUrl } from '../../_test-data';

const tokenReadUrl = `${siteUrl}/token/read`;
const tokenUploadUrl = `${siteUrl}/token/upload`;

describe('TokenManager', () => {
	afterEach(() => {
		fetchMock.restore();
	});

	describe('#addToken', () => {
		it('added token immediately available from getToken read', () => {
			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});
			const addedToken = defaultMediaApiToken();
			tokenManager.addToken('read', addedToken);
			return tokenManager.getToken('read').then((token) => {
				expect(token).toEqual(addedToken);
			});
		});
	});

	describe('#getToken', () => {
		it('get initial read token refreshed from server', () => {
			const expectedToken = defaultMediaApiToken();
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: {
					body: expectedToken,
				},
				name: 'token-read',
			});
			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});
			return tokenManager.getToken('read').then((token) => {
				expect(token).toEqual(expectedToken);
				expect(fetchMock.calls('token-read').length).toEqual(1);
			});
		});

		it('second get read returns current token', () => {
			const expectedToken = defaultMediaApiToken();
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: {
					body: expectedToken,
				},
				name: 'token-read',
			});
			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});
			return tokenManager
				.getToken('read')
				.then((token) => {
					expect(token).toEqual(expectedToken);
					expect(fetchMock.calls('token-read').length).toEqual(1);
					return tokenManager.getToken('read');
				})
				.then((token) => {
					expect(token).toEqual(expectedToken);
					expect(fetchMock.calls('token-read').length).toEqual(1);
				});
		});

		it('second get with force read returns new token', () => {
			const expectedToken1 = defaultMediaApiToken();
			const expectedToken2 = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(500),
				clientId: 'forced-refresh',
			};
			fetchMock
				.mock({
					matcher: tokenReadUrl,
					response: {
						body: expectedToken1,
					},
					name: 'token-read-1',
					repeat: 1,
				})
				.mock({
					matcher: tokenReadUrl,
					response: {
						body: expectedToken2,
					},
					name: 'token-read-2',
				});

			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});

			return tokenManager
				.getToken('read')
				.then((token) => {
					expect(token).toEqual(expectedToken1);
					expect(fetchMock.calls('token-read-1').length).toEqual(1);
					return tokenManager.getToken('read', true);
				})
				.then((token) => {
					expect(token).toEqual(expectedToken2);
					expect(fetchMock.calls('token-read-2').length).toEqual(1);
				});
		});

		it('get expired read token refreshes from server', () => {
			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});

			const addedExpiredToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(-60),
			};

			const expectedToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(500),
				clientId: 'refresh',
			};

			fetchMock.mock({
				matcher: tokenReadUrl,
				response: {
					body: expectedToken,
				},
				name: 'token-read',
			});

			tokenManager.addToken('read', addedExpiredToken);

			tokenManager
				.getToken('read')
				.then((token) => {
					expect(token).toEqual(expectedToken);
					return tokenManager.getToken('read');
				})
				.then((token) => {
					expect(token).toEqual(expectedToken);
				});

			tokenManager.getToken('read').then((token) => {
				expect(token).toEqual(expectedToken);
			});
			expect(fetchMock.calls('token-read').length).toEqual(1);
		});

		it('get expired upload token refreshes from server', () => {
			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});

			const addedExpiredToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(-60),
			};

			const expectedToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(500),
				clientId: 'refresh',
			};

			fetchMock.mock({
				matcher: tokenUploadUrl,
				response: {
					body: expectedToken,
				},
				name: 'token-upload',
			});

			tokenManager.addToken('upload', addedExpiredToken);

			tokenManager
				.getToken('upload')
				.then((token) => {
					expect(token).toEqual(expectedToken);
					return tokenManager.getToken('upload');
				})
				.then((token) => {
					expect(token).toEqual(expectedToken);
				});

			tokenManager.getToken('upload').then((token) => {
				expect(token).toEqual(expectedToken);
			});
			expect(fetchMock.calls('token-upload').length).toEqual(1);
		});

		it('read / upload tokens are separate tokens', () => {
			const expectedReadToken = {
				...defaultMediaApiToken(),
				clientId: 'read',
			};
			const expectedUploadToken = {
				...defaultMediaApiToken(),
				clientId: 'upload',
			};

			fetchMock
				.mock({
					matcher: tokenReadUrl,
					response: {
						body: expectedReadToken,
					},
					name: 'token-read',
				})
				.mock({
					matcher: tokenUploadUrl,
					response: {
						body: expectedUploadToken,
					},
					name: 'token-upload',
				});

			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});
			return tokenManager
				.getToken('read')
				.then((token) => {
					expect(token).toEqual(expectedReadToken);
					expect(fetchMock.calls('token-read').length).toEqual(1);
					return tokenManager.getToken('upload');
				})
				.then((token) => {
					expect(token).toEqual(expectedUploadToken);
					expect(fetchMock.calls('token-upload').length).toEqual(1);
				});
		});

		it('refreshes an added token that expires within the latency window', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const expiringToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(EXPIRES_AT_LATENCY_IN_SECONDS - 10),
			};
			const refreshedToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(500),
				clientId: 'refreshed',
			};
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: { body: refreshedToken },
				name: 'token-read',
			});
			tokenManager.addToken('read', expiringToken);

			await expect(tokenManager.getToken('read')).resolves.toEqual(refreshedToken);
			expect(fetchMock.calls('token-read')).toHaveLength(1);
		});

		it('does not request a new token when forceRefresh is false and the token is valid', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const addedToken = defaultMediaApiToken();
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: { body: { ...defaultMediaApiToken(), clientId: 'unexpected' } },
				name: 'token-read',
			});
			tokenManager.addToken('read', addedToken);

			await expect(tokenManager.getToken('read', false)).resolves.toEqual(addedToken);
			expect(fetchMock.calls('token-read')).toHaveLength(0);
		});

		it('force refreshes a valid added token and then serves the refreshed token', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const refreshedToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(500),
				clientId: 'forced-refresh',
			};
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: { body: refreshedToken },
				name: 'token-read',
			});
			tokenManager.addToken('read', defaultMediaApiToken());

			await expect(tokenManager.getToken('read', true)).resolves.toEqual(refreshedToken);
			await expect(tokenManager.getToken('read')).resolves.toEqual(refreshedToken);
			expect(fetchMock.calls('token-read')).toHaveLength(1);
		});

		it('shares a single request between concurrent forced refreshes', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const refreshedToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(500),
				clientId: 'forced-refresh',
			};
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: { body: refreshedToken },
				name: 'token-read',
			});
			tokenManager.addToken('read', defaultMediaApiToken());

			const tokens = await Promise.all([
				tokenManager.getToken('read', true),
				tokenManager.getToken('read', true),
				tokenManager.getToken('read'),
			]);

			// The unforced request is served the still valid token, the forced ones share one refresh
			expect(tokens[0]).toEqual(refreshedToken);
			expect(tokens[1]).toEqual(refreshedToken);
			expect(tokens[2].clientId).toEqual(defaultMediaApiToken().clientId);
			expect(fetchMock.calls('token-read')).toHaveLength(1);
		});

		it('requests a new token again once a previous refresh has completed', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const firstToken = { ...defaultMediaApiToken(), clientId: 'first' };
			const secondToken = { ...defaultMediaApiToken(), clientId: 'second' };
			fetchMock
				.mock({
					matcher: tokenUploadUrl,
					response: { body: firstToken },
					name: 'token-upload-1',
					repeat: 1,
				})
				.mock({
					matcher: tokenUploadUrl,
					response: { body: secondToken },
					name: 'token-upload-2',
				});

			await expect(tokenManager.getToken('upload', true)).resolves.toEqual(firstToken);
			await expect(tokenManager.getToken('upload', true)).resolves.toEqual(secondToken);
			expect(fetchMock.calls('token-upload-1')).toHaveLength(1);
			expect(fetchMock.calls('token-upload-2')).toHaveLength(1);
		});

		it('rejects when the token request fails', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: 500,
				name: 'token-read',
			});

			await expect(tokenManager.getToken('read')).rejects.toBeDefined();
			expect(fetchMock.calls('token-read')).toHaveLength(1);
		});

		it('a failed read token request does not affect upload tokens', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const uploadToken = { ...defaultMediaApiToken(), clientId: 'upload' };
			fetchMock
				.mock({ matcher: tokenReadUrl, response: 500, name: 'token-read' })
				.mock({ matcher: tokenUploadUrl, response: { body: uploadToken }, name: 'token-upload' });

			await expect(tokenManager.getToken('read')).rejects.toBeDefined();
			await expect(tokenManager.getToken('upload')).resolves.toEqual(uploadToken);
		});
	});

	describe('#addToken - additional cases', () => {
		it('replaces a previously added token of the same type', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const replacement = { ...defaultMediaApiToken(), clientId: 'replacement' };
			tokenManager.addToken('read', defaultMediaApiToken());
			tokenManager.addToken('read', replacement);

			await expect(tokenManager.getToken('read')).resolves.toEqual(replacement);
		});

		it('only makes the token available for the type it was added for', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const readToken = { ...defaultMediaApiToken(), clientId: 'read' };
			const uploadToken = { ...defaultMediaApiToken(), clientId: 'upload' };
			fetchMock.mock({
				matcher: tokenUploadUrl,
				response: { body: uploadToken },
				name: 'token-upload',
			});
			tokenManager.addToken('read', readToken);

			await expect(tokenManager.getToken('upload')).resolves.toEqual(uploadToken);
			await expect(tokenManager.getToken('read')).resolves.toEqual(readToken);
			expect(fetchMock.calls('token-upload')).toHaveLength(1);
		});
	});

	describe('#isValidToken', () => {
		const nowInSeconds = 1700000000;
		let dateNowSpy: jest.SpyInstance;

		beforeEach(() => {
			dateNowSpy = jest.spyOn(Date, 'now').mockReturnValue(nowInSeconds * 1000);
		});

		afterEach(() => {
			dateNowSpy.mockRestore();
		});

		const tokenExpiringIn = (seconds: number) => ({
			...defaultMediaApiToken(),
			expiresAt: nowInSeconds + seconds,
		});

		it('is valid when the token expires well after the latency window', () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			expect(tokenManager.isValidToken(tokenExpiringIn(3600))).toBe(true);
		});

		it('is valid when the token expires just outside the latency window', () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			expect(tokenManager.isValidToken(tokenExpiringIn(EXPIRES_AT_LATENCY_IN_SECONDS + 1))).toBe(
				true,
			);
		});

		it('is invalid when the token expires exactly at the latency window', () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			expect(tokenManager.isValidToken(tokenExpiringIn(EXPIRES_AT_LATENCY_IN_SECONDS))).toBe(false);
		});

		it('is invalid when the token has not expired yet but is inside the latency window', () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			expect(tokenManager.isValidToken(tokenExpiringIn(1))).toBe(false);
		});

		it('is invalid when the token has already expired', () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			expect(tokenManager.isValidToken(tokenExpiringIn(-60))).toBe(false);
		});

		it('takes sub-second time into account', () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			dateNowSpy.mockReturnValue(nowInSeconds * 1000 + 500);

			// 0.5s of validity left outside the latency window
			expect(tokenManager.isValidToken(tokenExpiringIn(EXPIRES_AT_LATENCY_IN_SECONDS + 1))).toBe(
				true,
			);
			// 0.5s inside the latency window
			expect(tokenManager.isValidToken(tokenExpiringIn(EXPIRES_AT_LATENCY_IN_SECONDS))).toBe(false);
		});
	});

	describe('#fetchNewToken', () => {
		it('requests a read token from the token/read path of the site service', async () => {
			const expectedToken = { ...defaultMediaApiToken(), clientId: 'read' };
			fetchMock
				.mock({ matcher: tokenReadUrl, response: { body: expectedToken }, name: 'token-read' })
				.mock({ matcher: tokenUploadUrl, response: 500, name: 'token-upload' });
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			await expect(tokenManager.fetchNewToken('read')).resolves.toEqual(expectedToken);
			expect(fetchMock.calls('token-read')).toHaveLength(1);
			expect(fetchMock.calls('token-upload')).toHaveLength(0);
		});

		it('requests an upload token from the token/upload path of the site service', async () => {
			const expectedToken = { ...defaultMediaApiToken(), clientId: 'upload' };
			fetchMock
				.mock({ matcher: tokenReadUrl, response: 500, name: 'token-read' })
				.mock({ matcher: tokenUploadUrl, response: { body: expectedToken }, name: 'token-upload' });
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			await expect(tokenManager.fetchNewToken('upload')).resolves.toEqual(expectedToken);
			expect(fetchMock.calls('token-upload')).toHaveLength(1);
			expect(fetchMock.calls('token-read')).toHaveLength(0);
		});

		it('always performs a request, even when a valid token has been added', async () => {
			const fetchedToken = { ...defaultMediaApiToken(), clientId: 'fetched' };
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: { body: fetchedToken },
				name: 'token-read',
			});
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			tokenManager.addToken('read', defaultMediaApiToken());

			await expect(tokenManager.fetchNewToken('read')).resolves.toEqual(fetchedToken);
			await expect(tokenManager.fetchNewToken('read')).resolves.toEqual(fetchedToken);
			expect(fetchMock.calls('token-read')).toHaveLength(2);
		});

		it('sends the security headers supplied by the service config', async () => {
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: { body: defaultMediaApiToken() },
				name: 'token-read',
			});
			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
				securityProvider: () => ({ headers: { 'X-Bogus': '10804' } }),
			});

			await tokenManager.fetchNewToken('read');

			const headers = fetchMock.calls('token-read')[0][1].headers;
			expect(headers['X-Bogus']).toEqual('10804');
		});

		it('rejects when the service responds with an error', async () => {
			fetchMock.mock({ matcher: tokenReadUrl, response: 403, name: 'token-read' });
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			await expect(tokenManager.fetchNewToken('read')).rejects.toBeDefined();
		});
	});
});
