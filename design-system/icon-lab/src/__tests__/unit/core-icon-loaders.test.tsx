import { getIconLoader, type LabIconName } from '../../entry-points/core-icon-loaders';
import { labIconNames } from '../../entry-points/core-icon-names';
import labIconMetadata from '../../metadata-core';

const allNames = Object.keys(labIconMetadata).sort();
const deprecatedNames = Object.entries(labIconMetadata)
	.filter(([, metadata]) => metadata.status === 'deprecated')
	.map(([name]) => name);

describe('icon-lab core icon loaders', () => {
	it('has a loader for every icon-lab core icon, including deprecated ones', () => {
		expect(deprecatedNames.length).toBeGreaterThan(0);
		for (const name of allNames) {
			expect(getIconLoader(name)).toEqual(expect.any(Function));
		}
	});

	it('returns null for unknown names and inherited object keys', () => {
		for (const name of ['unknown', 'constructor', 'toString', '__proto__']) {
			expect(getIconLoader(name)).toBeNull();
		}
	});

	it('types LabIconName as the icon-lab core icon names', () => {
		const name: LabIconName = 'ai-bot';
		// @ts-expect-error -- not an icon-lab icon.
		const unknown: LabIconName = 'not-an-icon';

		expect([name, unknown]).toEqual(['ai-bot', 'not-an-icon']);
	});
});

describe('icon-lab core icon names', () => {
	it('lists every non-deprecated icon-lab core icon, sorted, and no deprecated ones', () => {
		expect([...labIconNames]).toEqual(allNames.filter((name) => !deprecatedNames.includes(name)));
	});
});
