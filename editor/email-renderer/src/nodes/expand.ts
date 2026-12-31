import { fg } from '@atlaskit/platform-feature-flags/fg';

import { createTag } from '../create-tag';
import type { NodeSerializerOpts } from '../interfaces';
import { createContentId } from '../static';
import { createClassName } from '../styles/util';
import { createTable } from '../table-util';
import type { TableData } from '../table-util';

const className = createClassName('expand');

export const styles: string = `
.${className} {
  border: 1px solid rgba(9,30,66,0.25);
  border-radius: 4px;
}

.${className}-icon {
  width: 24px;
  height: 24px;
}

.${className}-iconWrapper {
  width: 24px;
  height: 24px;
  padding: 0 4px 0 8px;
}

.${className}-title {
  width: 100%;
  padding: 8px 0;
  color: rgba(9,30,66,0.60);
}

.${className}-content {
  font-size: 14px;
  line-height: 20px;
  padding: 4px 16px 8px 0;
}
`;

export default function expand({ attrs, text }: NodeSerializerOpts): string {
	if (!text) {
		return '';
	}

	const expandIconTd: TableData = {
		text: createTag('img', {
			class: className + '-icon',
			src: createContentId('expand'),
			// The expand title next to it carries the meaning, so the chevron is decorative.
			alt: fg('platform_ally_emoji_fixes_various_2') ? '' : undefined,
		}),
		attrs: { class: className + '-iconWrapper' },
	};

	const expandTitleTd: TableData = {
		text: attrs.title || 'Click here to expand...',
		attrs: { class: className + '-title' },
	};

	const expandContentTd: TableData = {
		text,
		attrs: { class: className + '-content' },
	};

	return createTable(
		[
			[expandIconTd, expandTitleTd],
			[{}, expandContentTd],
		],
		undefined,
		{ class: className },
	);
}
