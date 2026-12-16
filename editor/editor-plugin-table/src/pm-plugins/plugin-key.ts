// Entry file in package.json

import { PluginKey } from '@atlaskit/editor-prosemirror/state';

import type { TablePluginState } from '../types';

export const pluginKey: PluginKey<TablePluginState> = new PluginKey<TablePluginState>(
	'tablePlugin',
);
