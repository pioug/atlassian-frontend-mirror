import browserSupport from '../../../util/browser-support';
import { formatShortcut } from '../../../util/format-shortcut';
import type { Keymap } from '../../../util/keymaps';

const keymap = (mac: string, windows: string): Keymap => ({
	description: 'test shortcut',
	mac,
	windows,
});

describe('formatShortcut', () => {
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
