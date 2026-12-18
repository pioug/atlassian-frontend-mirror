/**
 * @jest-environment node
 */

import { getTenantCloudProvider } from './getTenantCloudProvider';

it('reads unknown during SSR, where there is no document', () => {
	expect(typeof document).toBe('undefined');
	expect(getTenantCloudProvider()).toBe('unknown');
});
