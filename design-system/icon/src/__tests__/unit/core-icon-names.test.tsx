import { type CoreIconName, getIconLoader } from '../../entry-points/core-icon-loaders';
import { coreIconNames } from '../../entry-points/core-icon-names';
import coreIconMetadata from '../../metadata-core';

const allNames = Object.keys(coreIconMetadata).sort();
const deprecatedNames = Object.entries(coreIconMetadata)
	.filter(([, metadata]) => metadata.status === 'deprecated')
	.map(([name]) => name);

describe('core icon loaders', () => {
	it('has a loader for every core icon, including deprecated ones', () => {
		expect(deprecatedNames).toContain('close');
		for (const name of allNames) {
			expect(getIconLoader(name)).toEqual(expect.any(Function));
		}
	});

	it('returns null for unknown names and inherited object keys', () => {
		for (const name of ['unknown', 'constructor', 'toString', '__proto__']) {
			expect(getIconLoader(name)).toBeNull();
		}
	});

	it('types CoreIconName as the core icon names, including deprecated ones', () => {
		const supported: CoreIconName = 'cross';
		const deprecated: CoreIconName = 'close';
		// @ts-expect-error -- not a core icon.
		const unknown: CoreIconName = 'not-an-icon';

		expect([supported, deprecated, unknown]).toEqual(['cross', 'close', 'not-an-icon']);
	});
});

describe('core icon names', () => {
	it('lists every non-deprecated core icon, sorted, and no deprecated ones', () => {
		expect([...coreIconNames]).toEqual(allNames.filter((name) => !deprecatedNames.includes(name)));
		expect(coreIconNames).not.toContain('close');
	});
});
