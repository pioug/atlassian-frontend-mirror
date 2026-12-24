import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { appendTimestamp } from '../../appendTimestamp';

describe('appendTimestamp', () => {
	describe('when platform_media_picker_clipboard_local_time is off', () => {
		const defaultDate = Date.UTC(2018, 11, 12, 15, 30, 45);

		beforeEach(() => {
			failGate('platform_media_picker_clipboard_local_time');
		});

		it('should work with normal file name', () => {
			expect(appendTimestamp('image.png', defaultDate)).toBe('image-20181212-153045.png');
		});

		it('should work with file names with dot', () => {
			expect(appendTimestamp('image.xyz.png', defaultDate)).toBe('image.xyz-20181212-153045.png');
		});

		it('should work with file names with dash', () => {
			expect(appendTimestamp('image-xyz.png', defaultDate)).toBe('image-xyz-20181212-153045.png');
		});

		it('should pad digits with zero', () => {
			expect(appendTimestamp('image.png', Date.UTC(0, 0, 1, 0, 0, 0))).toBe(
				'image-19000101-000000.png',
			);
		});

		it('should work when file has no extension', () => {
			expect(appendTimestamp('my-image', defaultDate)).toEqual('my-image-20181212-153045');
		});

		it('should work when there is a dot in the begining', () => {
			expect(appendTimestamp('.my-image.png', defaultDate)).toEqual(
				'.my-image-20181212-153045.png',
			);
		});
	});

	describe('when platform_media_picker_clipboard_local_time is on', () => {
		// Built with the local-time constructor so assertions hold in any time zone.
		const defaultDate = new Date(2018, 11, 12, 15, 30, 45).getTime();

		beforeEach(() => {
			passGate('platform_media_picker_clipboard_local_time');
		});

		afterEach(() => {
			jest.restoreAllMocks();
		});

		it('should format the timestamp in local time', () => {
			expect(appendTimestamp('image.png', defaultDate)).toBe('image-20181212-153045.png');
		});

		it('should use local date parts rather than UTC ones', () => {
			// Simulate a UTC+2 user (e.g. Helsinki): local getters differ from UTC getters.
			jest.spyOn(Date.prototype, 'getHours').mockReturnValue(17);
			jest.spyOn(Date.prototype, 'getUTCHours').mockReturnValue(15);

			expect(appendTimestamp('image.png', defaultDate)).toBe('image-20181212-173045.png');
		});

		it('should work with file names with dot', () => {
			expect(appendTimestamp('image.xyz.png', defaultDate)).toBe('image.xyz-20181212-153045.png');
		});

		it('should pad digits with zero', () => {
			expect(appendTimestamp('image.png', new Date(2019, 0, 2, 3, 4, 5).getTime())).toBe(
				'image-20190102-030405.png',
			);
		});

		it('should work when file has no extension', () => {
			expect(appendTimestamp('my-image', defaultDate)).toEqual('my-image-20181212-153045');
		});

		it('should work when there is a dot in the begining', () => {
			expect(appendTimestamp('.my-image.png', defaultDate)).toEqual(
				'.my-image-20181212-153045.png',
			);
		});
	});
});
