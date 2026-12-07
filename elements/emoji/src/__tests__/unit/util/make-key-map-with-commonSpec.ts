import { makeKeyMapWithCommon } from '../../../util/make-key-map-with-common';

describe('makeKeyMapWithCommon', () => {
	it('derives the windows and mac shortcuts from the common shortcut', () => {
		expect(makeKeyMapWithCommon('Bold', 'Mod-b')).toEqual({
			description: 'Bold',
			windows: 'Ctrl-b',
			mac: 'Cmd-b',
			common: 'Mod-b',
		});
	});

	it('uses the same shortcut on every platform when there is no Mod modifier', () => {
		expect(makeKeyMapWithCommon('Backspace', 'Backspace')).toEqual({
			description: 'Backspace',
			windows: 'Backspace',
			mac: 'Backspace',
			common: 'Backspace',
		});
	});

	it.each(['mod-b', 'MOD-b', 'mOd-b'])(
		'replaces the modifier case-insensitively but keeps the common shortcut as given (%s)',
		(common) => {
			expect(makeKeyMapWithCommon('Bold', common)).toEqual({
				description: 'Bold',
				windows: 'Ctrl-b',
				mac: 'Cmd-b',
				common,
			});
		},
	);

	it('keeps other modifiers and keys around the Mod modifier', () => {
		const keymap = makeKeyMapWithCommon('Redo', 'Shift-Mod-z');

		expect(keymap.windows).toBe('Shift-Ctrl-z');
		expect(keymap.mac).toBe('Shift-Cmd-z');
	});

	it('does not alter the description, even if it mentions Mod', () => {
		expect(makeKeyMapWithCommon('Mod key shortcut', 'Mod-m').description).toBe('Mod key shortcut');
	});

	it('supports an empty common shortcut', () => {
		expect(makeKeyMapWithCommon('Nothing', '')).toEqual({
			description: 'Nothing',
			windows: '',
			mac: '',
			common: '',
		});
	});
});
