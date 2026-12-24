import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { PluginKey, type Transaction } from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { BlockMenuPlugin, FLAG_ID } from '../blockMenuPluginType';
import { shouldSuppressKeyboardEvent } from './utils/shouldSuppressKeyboardEvent';

export const blockMenuPluginKey: PluginKey = new PluginKey('blockMenuPlugin');

/**
 * Adds the block menu effects to the transaction in which block controls pins or unpins a node:
 * the user intent and the active session timer.
 */
export const createPinChangeListener =
	(api: ExtractInjectionAPI<BlockMenuPlugin> | undefined) =>
	(
		{ anchorName, isUnpin }: { anchorName?: string; isUnpin: boolean },
		{ tr }: { tr: Transaction },
	): void => {
		const currentUserIntent = api?.userIntent?.sharedState.currentState()?.currentUserIntent;
		const blockControlsState = api?.blockControls?.sharedState.currentState();
		const isMenuCurrentlyOpen = blockControlsState?.isMenuOpen;
		const menuTriggerBy = blockControlsState?.menuTriggerBy;

		if (isUnpin) {
			if (currentUserIntent === 'blockMenuOpen') {
				api?.userIntent?.commands.setCurrentUserIntent('default')({ tr });
			}
			// When closing the menu, restart the active session timer
			if (isMenuCurrentlyOpen && fg('platform_editor_ease_of_use_metrics')) {
				api?.metrics?.commands.startActiveSessionTimer()({ tr });
			}
			return;
		}

		if (
			(menuTriggerBy === undefined || (!!menuTriggerBy && menuTriggerBy === anchorName)) &&
			currentUserIntent === 'blockMenuOpen'
		) {
			api?.userIntent?.commands.setCurrentUserIntent(
				blockControlsState?.isSelectedViaDragHandle ? 'dragHandleSelected' : 'default',
			)({ tr });
			// When closing the menu, restart the active session timer
			if (fg('platform_editor_ease_of_use_metrics')) {
				api?.metrics?.commands.startActiveSessionTimer()({ tr });
			}
		} else if (!isMenuCurrentlyOpen && fg('platform_editor_ease_of_use_metrics')) {
			// When opening the menu, pause the active session timer
			api?.metrics?.commands.handleIntentToStartEdit({
				shouldStartTimer: false,
				shouldPersistActiveSession: true,
			})({ tr });
		}
	};

type BlockMenuPluginState = {
	showFlag: FLAG_ID | false;
};

export const createPlugin = (
	api: ExtractInjectionAPI<BlockMenuPlugin> | undefined,
): SafePlugin<BlockMenuPluginState> => {
	return new SafePlugin<BlockMenuPluginState>({
		key: blockMenuPluginKey,
		state: {
			init() {
				return {
					showFlag: false,
				};
			},

			apply: (tr, currentPluginState) => {
				const meta = tr.getMeta(blockMenuPluginKey);

				return {
					showFlag: meta?.showFlag ?? currentPluginState.showFlag,
				};
			},
		},
		props: {
			handleKeyDown: (_editorView: EditorView, event: KeyboardEvent) => {
				const blockMenuOpen =
					api?.userIntent?.sharedState.currentState()?.currentUserIntent === 'blockMenuOpen';

				// Exit early and do nothing when block menu is closed
				if (!blockMenuOpen) {
					return false;
				}

				// Block further handling of key events when block menu is open
				// Except for backspace/delete/copy/cut/paste/undo/redo/copy-link-to-selection which should be handled by the selection preservation plugin
				return shouldSuppressKeyboardEvent(event);
			},
		},
	});
};
