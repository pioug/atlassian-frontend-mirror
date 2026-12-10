import type { EditorPresetBuilder } from '@atlaskit/editor-common/preset/builder';

type PresetEntry = Function | [Function, unknown];

const describeValue = (value: unknown): unknown => {
	if (typeof value === 'function') {
		return '[function]';
	}
	if (Array.isArray(value)) {
		return value.map(describeValue);
	}
	if (value && typeof value === 'object') {
		// Class instances (providers, promises) are compared by type, not by contents
		if (Object.getPrototypeOf(value) !== Object.prototype) {
			return `[${value.constructor?.name ?? 'object'}]`;
		}
		return Object.fromEntries(
			Object.entries(value)
				.sort(([a], [b]) => a.localeCompare(b))
				.map(([key, entry]) => [key, describeValue(entry)]),
		);
	}
	return value;
};

/**
 * Describes a preset as the ordered list of plugins added to it and the configuration each one was
 * added with, so two presets can be compared with `toEqual`.
 *
 * Plugins are compared by reference: the copy and the editor-core original import plugins from the
 * same packages, so the same plugin is the same function. Functions inside a configuration are
 * closures created per call, so they are compared by position only.
 */
export const describePreset = (
	// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Accepts any preset
	preset: EditorPresetBuilder<any, any>,
): Array<{ config: unknown; plugin: Function }> => {
	// `data` is private; reading it is the only way to see the configuration a plugin was added with.
	const entries = (preset as unknown as { data: PresetEntry[] }).data;
	return entries.map((entry) =>
		Array.isArray(entry)
			? { plugin: entry[0], config: describeValue(entry[1]) }
			: { plugin: entry, config: undefined },
	);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Accepts any preset
export const pluginNames = (preset: EditorPresetBuilder<any, any>): string[] =>
	preset.build().map((plugin: { name: string }) => plugin.name);
