import type { Command } from '@atlaskit/editor-common/types/command';

import { createCommand } from './plugin-state';
import type { StickyPluginState } from './types';

export const removeStickyState = (pos: number): Command =>
	createCommand({ name: 'REMOVE', pos }, (tr) => tr.setMeta('addToHistory', false));

export const replaceStickyState = (state: StickyPluginState): Command =>
	createCommand({ name: 'REPLACE', state }, (tr) => tr.setMeta('addToHistory', false));
