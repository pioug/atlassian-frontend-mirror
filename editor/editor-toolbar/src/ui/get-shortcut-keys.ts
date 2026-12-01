const macModifierPattern = /^[⌘⌃⌥⇧]+/u;
const trailingPlusPattern = /\+\+$/u;
const singleKeyPattern = /^(?:[\s\S]|[A-Za-z][A-Za-z0-9]+)$/u;

/**
 * Convert a formatted shortcut label into the keys accepted by DropdownItem.
 */
export function getShortcutKeys(label: string | undefined): string[] | undefined {
	if (!label) {
		return;
	}
	if (label === '+') {
		return [label];
	}

	const macModifiers = label.match(macModifierPattern)?.[0];
	const keys = macModifiers
		? [...macModifiers, label.slice(macModifiers.length)]
		: label.replace(trailingPlusPattern, '+Plus').split('+');
	const key = keys[keys.length - 1];
	// Text sequences such as [] have no equivalent simultaneous key combination.
	if (!key || !singleKeyPattern.test(key)) {
		return;
	}
	return keys;
}
