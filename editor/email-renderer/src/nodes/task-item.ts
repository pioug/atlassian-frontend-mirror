import { fg } from '@atlaskit/platform-feature-flags/fg';

import { createTag } from '../create-tag';
import type { NodeSerializerOpts } from '../interfaces';
import { createContentId } from '../static';
import { createClassName } from '../styles/util';
import { createTable } from '../table-util';
import type { TableData } from '../table-util';

enum TaskState {
	TODO = 'TODO',
	DONE = 'DONE',
}

const className = createClassName('taskItem');

export const styles: string = `
.${className}-img {
  width: 16px;
  height: 16px;
}
.${className}-iconTd {
  vertical-align: top;
  padding: 10px 0px 0px 8px;
  line-height: 20px;
  width: 24px;
  height: 24px;
}
.${className}-textTd {
  font-size: 14px;
  line-height: 20px;
  padding: 8px 8px 8px 0;
}
.${className}-mainContent {
  border-radius: 3px;
  table-layout: fixed;
  line-height: 20px;
}
.${className}-wrapper {
  padding: 4px 0px 4px 0;
}
`;

// Built per render so the feature gate is read at serialize time rather than at module load. The
// checkbox is the only thing conveying whether the action item is done, so it is not decorative.
const createIcons = (): { [K in TaskState]: string } => ({
	TODO: createTag('img', {
		class: className + '-img',
		src: createContentId('taskItemUnchecked'),
		alt: fg('platform_ally_emoji_fixes_various_2') ? 'Incomplete action item' : undefined,
	}),
	DONE: createTag('img', {
		class: className + '-img',
		src: createContentId('taskItemChecked'),
		alt: fg('platform_ally_emoji_fixes_various_2') ? 'Completed action item' : undefined,
	}),
});

interface TaskItemAttrs {
	localId: string;
	state: TaskState;
}

export default function taskItem({ attrs, text }: NodeSerializerOpts): string {
	// If there is no content, we shouldn't render anything
	if (!text) {
		return '';
	}

	const state = (attrs as TaskItemAttrs).state;

	const iconTd: TableData = {
		text: createIcons()[state],
		attrs: { class: className + '-iconTd' },
	};

	const textTd: TableData = {
		text,
		attrs: { class: className + '-textTd' },
	};

	const mainContentTable = createTable(
		[[iconTd, textTd]],
		{},
		{ class: `${className}-mainContent` },
	);

	return createTable([
		[
			{
				text: mainContentTable,
				attrs: { class: `${className}-wrapper` },
			},
		],
	]);
}
