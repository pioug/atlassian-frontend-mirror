/**
 * The flag name and parameter of a `featureFlags` key. Experiment parameters are keyed
 * `<experiment>:<parameter>`, and gates are keyed by name, so a gate has no parameter.
 */
export const splitFlagKey = (key: string): readonly [name: string, parameter?: string] => {
	const separator = key.indexOf(':');
	return separator === -1 ? [key] : [key.slice(0, separator), key.slice(separator + 1)];
};
