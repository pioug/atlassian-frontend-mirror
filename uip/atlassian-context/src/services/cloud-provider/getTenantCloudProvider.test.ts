import { getTenantCloudProvider } from './getTenantCloudProvider';

describe('getTenantCloudProvider', () => {
	afterEach(() => {
		jest.restoreAllMocks();
	});

	it.each([
		['Atl-Ctx-Cloud-Service-Provider=GCP', 'gcp'],
		['Atl-Ctx-Cloud-Service-Provider=AWS', 'aws'],
		['a=1; Atl-Ctx-Cloud-Service-Provider=GCP; b=2', 'gcp'],
		['', 'unknown'],
		['Bifrost-Atl-Ctx-Cloud-Service-Provider=GCP', 'unknown'],
		['Bifrost-Atl-Ctx-Cloud-Service-Provider=GCP; Atl-Ctx-Cloud-Service-Provider=AWS', 'aws'],
		['Atl-Ctx-Cloud-Service-Provider=GCP; Atl-Ctx-Cloud-Service-Provider=GCP', 'unknown'],
		['Atl-Ctx-Cloud-Service-Provider=GCP; Atl-Ctx-Cloud-Service-Provider=AWS', 'unknown'],
		['Atl-Ctx-Cloud-Service-Provider=', 'unknown'],
		['Atl-Ctx-Cloud-Service-Provider=gcp', 'unknown'],
		['Atl-Ctx-Cloud-Service-Provider=AZURE', 'unknown'],
		['Atl-Ctx-Cloud-Service-Provider=GCP=extra', 'unknown'],
	])('reads cookie string %j as %s', (cookies, provider) => {
		jest.spyOn(document, 'cookie', 'get').mockReturnValue(cookies);

		expect(getTenantCloudProvider()).toBe(provider);
	});

	it('reads the current cookie on each call', () => {
		jest
			.spyOn(document, 'cookie', 'get')
			.mockReturnValueOnce('Atl-Ctx-Cloud-Service-Provider=AWS')
			.mockReturnValueOnce('Atl-Ctx-Cloud-Service-Provider=GCP');

		expect(getTenantCloudProvider()).toBe('aws');
		expect(getTenantCloudProvider()).toBe('gcp');
	});

	it('returns unknown when the browser denies cookie access', () => {
		jest.spyOn(document, 'cookie', 'get').mockImplementation(() => {
			throw new DOMException('Cookie access denied', 'SecurityError');
		});

		expect(getTenantCloudProvider()).toBe('unknown');
	});
});
