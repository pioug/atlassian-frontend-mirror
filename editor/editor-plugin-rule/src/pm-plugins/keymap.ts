import type { EditorAnalyticsAPI } from '@atlaskit/editor-common/analytics/api';
import { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import { keymap as editorKeymap } from '@atlaskit/editor-common/keymap';
import {
	alignCenter,
	alignLeft,
	alignRight,
	bindKeymapWithCommand,
	bindKeymapWithEditorCommand,
	escape,
	insertRule,
} from '@atlaskit/editor-common/keymaps';
import type { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import { keymap } from '@atlaskit/editor-prosemirror/keymap';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { insertHorizontalRule, updateBodiedRuleAlignment } from './commands';

export function keymapPlugin(editorAnalyticsAPI: EditorAnalyticsAPI | undefined): SafePlugin {
	const list = {};

	bindKeymapWithCommand(
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		insertRule.common!,
		insertHorizontalRule(editorAnalyticsAPI)(INPUT_METHOD.SHORTCUT),
		list,
	);

	// On the top-layer path, Escape is not bound. A handled key makes ProseMirror call
	// `preventDefault()`, which claims the Escape, so no layer around the editor (for example a modal)
	// would close on it.
	if (!fg('platform-dst-top-layer')) {
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		bindKeymapWithCommand(escape.common!, () => true, list);
	}

	if (
		isExperimentEnabled('platform_editor_lovability_bodied_rule_support') &&
		isExperimentEnabled('platform_editor_lovability_dividers_m2')
	) {
		for (const [alignment, shortcut] of [
			['start', alignLeft],
			['center', alignCenter],
			['end', alignRight],
		] as const) {
			if (shortcut.common) {
				bindKeymapWithEditorCommand(
					shortcut.common,
					updateBodiedRuleAlignment(alignment, editorAnalyticsAPI, INPUT_METHOD.SHORTCUT),
					list,
				);
			}
		}
		return editorKeymap(list);
	}

	return keymap(list) as SafePlugin;
}

export default keymapPlugin;
