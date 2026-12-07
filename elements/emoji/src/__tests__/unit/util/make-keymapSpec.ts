import { makeKeymap } from '../../../util/make-keymap';

describe('makeKeymap', () => {
	it('builds a keymap from the description and per-platform shortcuts', () => {
		expect(makeKeymap('Undo', 'Ctrl-z', 'Cmd-z', 'Mod-z')).toEqual({
			description: 'Undo',
			windows: 'Ctrl-z',
			mac: 'Cmd-z',
			common: 'Mod-z',
		});
	});

	it('replaces the Mod modifier with Ctrl on windows and Cmd on mac', () => {
		const keymap = makeKeymap('Bold', 'Mod-b', 'Mod-b');

		expect(keymap.windows).toBe('Ctrl-b');
		expect(keymap.mac).toBe('Cmd-b');
	});

	it.each(['mod-b', 'MOD-b', 'mOd-b'])('replaces the modifier case-insensitively (%s)', (keys) => {
		const keymap = makeKeymap('Bold', keys, keys);

		expect(keymap.windows).toBe('Ctrl-b');
		expect(keymap.mac).toBe('Cmd-b');
	});

	it('keeps other modifiers and keys around the Mod modifier', () => {
		const keymap = makeKeymap('Redo', 'Shift-Mod-z', 'Shift-Mod-z');

		expect(keymap.windows).toBe('Shift-Ctrl-z');
		expect(keymap.mac).toBe('Shift-Cmd-z');
	});

	it('leaves shortcuts without a Mod modifier untouched', () => {
		const keymap = makeKeymap('Delete', 'Backspace', 'Delete');

		expect(keymap.windows).toBe('Backspace');
		expect(keymap.mac).toBe('Delete');
	});

	it('leaves the common shortcut unmodified', () => {
		expect(makeKeymap('Bold', 'Mod-b', 'Mod-b', 'Mod-b').common).toBe('Mod-b');
	});

	it('leaves the common shortcut undefined when it is not provided', () => {
		const keymap = makeKeymap('Bold', 'Ctrl-b', 'Cmd-b');

		expect(keymap).toHaveProperty('common', undefined);
	});

	it('does not alter the description, even if it mentions Mod', () => {
		expect(makeKeymap('Mod key shortcut', 'Mod-m', 'Mod-m').description).toBe('Mod key shortcut');
	});

	it('supports empty shortcuts', () => {
		expect(makeKeymap('', '', '', '')).toEqual({
			description: '',
			windows: '',
			mac: '',
			common: '',
		});
	});
});
