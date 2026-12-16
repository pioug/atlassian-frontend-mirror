/* eslint-disable @atlaskit/editor/no-re-export */
// Entry file in package.json

export {
	/**
	 * @private
	 * @deprecated Use {@link tablePlugin} instead.
	 */
	default as tablesPlugin,
	default as tablePlugin,
} from './tablePlugin';
export type {
	TablePlugin,
	TablePluginOptions,
	TablePluginDependencies,
	TablePluginActions,
	TablePluginCommands,
} from './tablePluginType';
