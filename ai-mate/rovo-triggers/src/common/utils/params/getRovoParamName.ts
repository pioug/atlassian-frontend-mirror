import { ROVO_PARAM_PREFIX } from './constants';

// The name the link reader gives a query key, or undefined when the key is not a Chat param.
// The key's first letter after the prefix can be in either case. This file must not import the
// params entry: tests mock that entry, and a module it loads cannot load it back.
export const getRovoParamName = (key: string | undefined): string | undefined => {
	if (!key?.startsWith(ROVO_PARAM_PREFIX)) {
		return undefined;
	}
	const name = key.replace(ROVO_PARAM_PREFIX, '');
	return name.charAt(0).toLowerCase() + name.slice(1);
};
