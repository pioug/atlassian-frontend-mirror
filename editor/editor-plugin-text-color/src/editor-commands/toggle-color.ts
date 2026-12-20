import { removeMark } from '@atlaskit/editor-common/mark';
import { toggleMark } from '@atlaskit/editor-common/mark/commands';
import type { EditorCommand } from '@atlaskit/editor-common/types/editor-command';
import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';

import { ACTIONS, pluginKey } from '../pm-plugins/main';
import { overrideMarks } from '../pm-plugins/utils/constants';
import { getDisabledStateNew } from '../pm-plugins/utils/disabled';

export const toggleColor =
	(color: string): EditorCommand =>
	({ tr }) => {
		const { textColor } = tr.doc.type.schema.marks;

		const disabledState = getDisabledStateNew(tr);
		if (disabledState) {
			tr.setMeta(pluginKey, { action: ACTIONS.DISABLE });
			return tr;
		}

		if (!expValEquals('platform_editor_lovability_text_bg_color', 'isEnabled', true)) {
			overrideMarks.forEach((mark) => {
				const { marks } = tr.doc.type.schema;
				if (marks[mark]) {
					removeMark(marks[mark])({ tr });
				}
			});
		}

		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		toggleMark(textColor, { color })({ tr });

		return tr;
	};
