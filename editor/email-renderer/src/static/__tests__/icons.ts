import * as icons from '../icons';
import { IconName } from '../icons';

const expectedNames = [
	'info',
	'note',
	'tip',
	'success',
	'warning',
	'error',
	'custom',
	'decision',
	'taskItemChecked',
	'taskItemUnchecked',
	'genericAttachment',
	'audioAttachment',
	'videoAttachment',
	'archiveAttachment',
	'documentAttachment',
	'expand',
];

const iconExports: Record<string, unknown> = Object.fromEntries(
	Object.entries(icons).filter(([key]) => key !== 'IconName'),
);

describe('static icons', () => {
	it('should map every IconName key to the same string value', () => {
		expect(Object.keys(IconName).sort()).toEqual([...expectedNames].sort());
		Object.entries(IconName).forEach(([key, value]) => {
			expect(value).toBe(key);
		});
	});

	it('should export one icon for each IconName', () => {
		expect(Object.keys(iconExports).sort()).toEqual([...expectedNames].sort());
	});

	it.each(expectedNames)('should export %s as a non-empty base64 string', (name) => {
		const icon = iconExports[name];

		expect(typeof icon).toBe('string');
		expect((icon as string).length).toBeGreaterThan(0);
		expect(icon).toMatch(/^[A-Za-z0-9+/]+={0,2}$/u);
	});

	it('should export PNG data for every icon', () => {
		Object.values(iconExports).forEach((icon) => {
			// A base64 encoded PNG always starts with the signature "iVBORw0KGgo"
			expect(String(icon).startsWith('iVBORw0KGgo')).toBe(true);
		});
	});
});
