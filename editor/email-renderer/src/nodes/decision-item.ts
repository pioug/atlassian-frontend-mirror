import { fg } from '@atlaskit/platform-feature-flags/fg';

import { createTag } from '../create-tag';
import type { NodeSerializerOpts } from '../interfaces';
import { createContentId } from '../static';
import { createClassName } from '../styles/util';
import { createTable } from '../table-util';
import type { TableData } from '../table-util';

enum DecisionState {
	DECIDED = 'DECIDED',
}

const className = createClassName('decision');
export const styles: string = `
.${className} {
  padding: 4px 0px 4px 0;
}
.${className}-content {
  border-radius: 3px;
  table-layout: fixed;
  line-height: 20px;
}
.${className}-icon {
  width: 16px;
  height: 16px;
}
.${className}-iconTd {
  vertical-align: top;
  padding: 11px 0px 0px 8px;
  width: 24px;
  height: 24px;
}
.${className}-textTd {
  font-size: 14px;
  padding: 8px 8px 8px 0;
}
`;

// Built per render so the feature gate is read at serialize time rather than at module load.
const createIcons = (): { [K in DecisionState]: string } => ({
	DECIDED: createTag('img', {
		class: className + '-icon',
		src: createContentId('decision'),
		// The adjacent decision text carries the meaning, so the bullet is decorative.
		alt: fg('platform_ally_emoji_fixes_various_2') ? '' : undefined,
	}),
});

interface DecisionItemAttrs {
	localId: string;
	state: DecisionState;
}

export default function decisionItem({ attrs, text }: NodeSerializerOpts): string {
	// If there is no content, we shouldn't render anything
	if (!text) {
		return '';
	}

	const state = (attrs as DecisionItemAttrs).state;

	const iconTd: TableData = {
		text: createIcons()[state],
		attrs: { class: className + '-iconTd' },
	};

	const textTd: TableData = {
		text,
		attrs: { class: className + '-textTd' },
	};

	const mainContentTable = createTable([[iconTd, textTd]], {}, { class: className + '-content' });

	return createTable([
		[
			{
				text: mainContentTable,
				attrs: { class: className },
			},
		],
	]);
}
