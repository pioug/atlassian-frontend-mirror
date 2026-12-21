/// <reference types="node" />
const _default_1: string | false | undefined =
	typeof process !== 'undefined' &&
	process !== null &&
	// Atlaspack needs a direct property read to inline the build-time pin.
	(process.env == null ? undefined : process.env['ANALYTICS_NEXT_MODERN_CONTEXT']);
export default _default_1;
