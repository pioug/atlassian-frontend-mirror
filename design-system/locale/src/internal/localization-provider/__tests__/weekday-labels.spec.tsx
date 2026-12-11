import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { createLocalizationProvider } from '../localization-provider';

describe('weekday labels with the gate enabled', () => {
	beforeEach(() => {
		passGate('platform_dst_locale_weekday_labels');
	});

	it('distinguishes all seven short Vietnamese names in a Sunday-first week', () => {
		const provider = createLocalizationProvider('vi');

		expect(provider.getDaysShort(0)).toEqual(['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']);
	});

	it('rotates the short Vietnamese names for a Monday-first week', () => {
		const provider = createLocalizationProvider('vi-VN');

		expect(provider.getDaysShort(1)).toEqual(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
	});

	it('preserves word breaks in full Vietnamese weekday names', () => {
		const provider = createLocalizationProvider('vi-VN');

		expect(provider.getDaysLong(1)).toEqual([
			'Thứ Hai',
			'Thứ Ba',
			'Thứ Tư',
			'Thứ Năm',
			'Thứ Sáu',
			'Thứ Bảy',
			'Chủ Nhật',
		]);
	});

	it('keeps compact French headings when their three-character abbreviations are distinct', () => {
		const provider = createLocalizationProvider('fr');

		expect(provider.getDaysShort()).toEqual(['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam']);
	});

	it('uses Hebrew narrow names when the first three characters repeat', () => {
		const provider = createLocalizationProvider('he');

		expect(provider.getDaysShort()).toEqual(['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳']);
	});

	it('keeps compact Swahili headings when narrow names also repeat', () => {
		const provider = createLocalizationProvider('sw-TZ');

		expect(provider.getDaysShort()).toEqual(['Jum', 'Jum', 'Jum', 'Jum', 'Alh', 'Iju', 'Jum']);
	});

	it('preserves word breaks in full Irish weekday names', () => {
		expect(createLocalizationProvider('ga').getDaysLong(1)[0]).toBe('Dé Luain');
	});
});

it('keeps the original short and full weekday names with the gate disabled', () => {
	failGate('platform_dst_locale_weekday_labels');
	const provider = createLocalizationProvider('vi-VN');

	expect(provider.getDaysShort(1)).toEqual(['Thứ', 'Thứ', 'Thứ', 'Thứ', 'Thứ', 'Thứ', 'CN']);
	expect(provider.getDaysLong(1)[0]).toBe('ThứHai');
});
