import { isGcpForRouting } from './isGcpForRouting';

describe('isGcpForRouting', () => {
	afterEach(() => {
		delete (globalThis as { ssrContext?: unknown }).ssrContext;
		jest.restoreAllMocks();
	});

	it('reads the current Edge tenant cookie in the browser', () => {
		jest
			.spyOn(document, 'cookie', 'get')
			.mockReturnValueOnce('Atl-Ctx-Cloud-Service-Provider=GCP')
			.mockReturnValueOnce('Atl-Ctx-Cloud-Service-Provider=AWS')
			.mockReturnValueOnce('');

		expect(isGcpForRouting()).toBe(true);
		expect(isGcpForRouting()).toBe(false);
		expect(isGcpForRouting()).toBe(false);
	});

	it.each([undefined, null])('reads the Edge cookie when ssrContext is %s', (ssrContext) => {
		Object.defineProperty(globalThis, 'ssrContext', { value: ssrContext, configurable: true });
		const cookie = jest
			.spyOn(document, 'cookie', 'get')
			.mockReturnValue('Atl-Ctx-Cloud-Service-Provider=GCP');

		expect(isGcpForRouting()).toBe(true);
		expect(cookie).toHaveBeenCalledTimes(1);
	});

	it.each([
		[true, true],
		[false, false],
		[undefined, false],
	])('uses the server flag when isInGCP is %s', (isInGCP, expected) => {
		Object.defineProperty(globalThis, 'ssrContext', { value: { isInGCP }, configurable: true });
		const cookie = jest.spyOn(document, 'cookie', 'get');

		expect(isGcpForRouting()).toBe(expected);
		expect(cookie).not.toHaveBeenCalled();
	});
});
