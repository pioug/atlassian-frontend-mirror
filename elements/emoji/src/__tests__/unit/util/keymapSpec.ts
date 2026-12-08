import browserSupport from '../../../util/browser-support';
import { formatShortcut } from '../../../util/format-shortcut';
import type { Keymap } from '../../../util/keymaps';
import { makeKeyMapWithCommon } from '../../../util/make-key-map-with-common';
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

describe('formatShortcut', () => {
	const keymap = (mac: string, windows: string): Keymap => ({
		description: 'test shortcut',
		mac,
		windows,
	});

	const originalMac = browserSupport.mac;

	afterEach(() => {
		browserSupport.mac = originalMac;
	});

	describe('on mac', () => {
		beforeEach(() => {
			browserSupport.mac = true;
		});

		it('uses the mac keymap and joins keys without a separator', () => {
			expect(formatShortcut(keymap('Cmd-b', 'Ctrl-q'))).toBe('⌘B');
		});

		it.each([
			['Cmd-k', '⌘K'],
			['Shift-k', '⇧K'],
			['Ctrl-k', '⌃K'],
			['Alt-k', '⌥K'],
		])('replaces the modifier in %s with its symbol', (mac, expected) => {
			expect(formatShortcut(keymap(mac, 'unused'))).toBe(expected);
		});

		it('replaces several modifiers in one shortcut', () => {
			expect(formatShortcut(keymap('Cmd-Shift-Alt-Ctrl-z', 'unused'))).toBe('⌘⇧⌥⌃Z');
		});

		it('replaces Backspace with the delete symbol', () => {
			expect(formatShortcut(keymap('Backspace', 'unused'))).toBe('⌫');
			expect(formatShortcut(keymap('Cmd-Backspace', 'unused'))).toBe('⌘⌫');
		});

		it('replaces Enter with the return symbol', () => {
			expect(formatShortcut(keymap('Enter', 'unused'))).toBe('⏎');
			expect(formatShortcut(keymap('Shift-Enter', 'unused'))).toBe('⇧⏎');
		});

		it('matches modifier names case-insensitively', () => {
			expect(formatShortcut(keymap('cmd-shift-p', 'unused'))).toBe('⌘⇧P');
		});

		it.each([
			['ArrowLeft', '←'],
			['ArrowRight', '→'],
			['ArrowUp', '↑'],
			['ArrowDown', '↓'],
		])('replaces a trailing %s with an arrow symbol', (key, arrow) => {
			expect(formatShortcut(keymap(`Cmd-${key}`, 'unused'))).toBe(`⌘${arrow}`);
		});

		it('leaves a multi-character last key untouched', () => {
			expect(formatShortcut(keymap('Cmd-Space', 'unused'))).toBe('⌘Space');
		});
	});

	describe('on other platforms', () => {
		beforeEach(() => {
			browserSupport.mac = false;
		});

		it('uses the windows keymap and joins keys with a plus', () => {
			expect(formatShortcut(keymap('Cmd-q', 'Ctrl-b'))).toBe('Ctrl+B');
		});

		it('does not replace modifiers with symbols', () => {
			expect(formatShortcut(keymap('unused', 'Ctrl-Shift-Alt-z'))).toBe('Ctrl+Shift+Alt+Z');
		});

		it('replaces Backspace with the delete symbol', () => {
			expect(formatShortcut(keymap('unused', 'Backspace'))).toBe('⌫');
			expect(formatShortcut(keymap('unused', 'Ctrl-Backspace'))).toBe('Ctrl+⌫');
		});

		it('does not replace Enter with a symbol', () => {
			expect(formatShortcut(keymap('unused', 'Shift-Enter'))).toBe('Shift+Enter');
		});

		it('capitalises a single letter key', () => {
			expect(formatShortcut(keymap('unused', 'k'))).toBe('K');
		});

		it('keeps a single digit key', () => {
			expect(formatShortcut(keymap('unused', 'Ctrl-1'))).toBe('Ctrl+1');
		});

		it.each([
			['ArrowLeft', '←'],
			['ArrowRight', '→'],
			['ArrowUp', '↑'],
			['ArrowDown', '↓'],
		])('replaces a trailing %s with an arrow symbol', (key, arrow) => {
			expect(formatShortcut(keymap('unused', key))).toBe(arrow);
			expect(formatShortcut(keymap('unused', `Ctrl-${key}`))).toBe(`Ctrl+${arrow}`);
		});

		it('matches arrow keys case-insensitively', () => {
			expect(formatShortcut(keymap('unused', 'Ctrl-arrowleft'))).toBe('Ctrl+←');
		});

		it('only capitalises the last key', () => {
			expect(formatShortcut(keymap('unused', 'ctrl-k'))).toBe('ctrl+K');
		});

		it('leaves a multi-character last key untouched', () => {
			expect(formatShortcut(keymap('unused', 'Ctrl-Space'))).toBe('Ctrl+Space');
		});
	});
});
