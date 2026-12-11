/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { Fragment } from 'react';

import { jsx } from '@compiled/react';

import { fg } from '@atlaskit/platform-feature-flags/fg';

import { calculateTruncation } from './calculateTruncation';
import { TruncateLeft } from './TruncateLeft-compiled';
import { TruncateRight } from './TruncateRight-compiled';
import type { TruncateProps } from './truncateTextTypes';

const placeholder = ' ';

// The white space CSS collapses. Runs of it show as one space, and none at either end.
const collapsibleWhiteSpaceRun = /[ \t\n\r\f]+/g;
const edgeSpace = /^ | $/g;

export const Truncate: React.FC<TruncateProps> = ({
	text,
	fontSizePX = 11, // Must be calibrated with fontSize
	startFixedChars = 4, // 1 char + 3 dots
	endFixedChars = 7, // file extension 3/4 chars + a fraction of the name
}) => {
	// Each part is an inline-block with `white-space: nowrap`, which drops a space that ends the
	// left part or starts the right one: "Jira product page" showed as "Jira productpage". With the
	// gate on, the text is collapsed the way CSS would show it and a split name keeps its white
	// space as written, so the space at the split is the only visible difference.
	const keepSplitSpace = fg('wiv_attachments_names_keep_spaces');
	const shownText = keepSplitSpace
		? text.replace(collapsibleWhiteSpaceRun, ' ').replace(edgeSpace, '')
		: text;
	const { left: leftStr, right: rightStr } = calculateTruncation(
		shownText,
		startFixedChars,
		endFixedChars,
	);
	// Unsplit, the right part holds a lone placeholder space, which must stay collapsed.
	const preserveWhiteSpace = keepSplitSpace && leftStr !== rightStr;

	return (
		<Fragment>
			<TruncateLeft
				fontSizePX={fontSizePX}
				startFixedChars={startFixedChars}
				endFixedChars={endFixedChars}
				preserveWhiteSpace={preserveWhiteSpace}
			>
				{leftStr}
			</TruncateLeft>
			<TruncateRight
				fontSizePX={fontSizePX}
				startFixedChars={startFixedChars}
				endFixedChars={endFixedChars}
				preserveWhiteSpace={preserveWhiteSpace}
			>
				{leftStr === rightStr ? placeholder : rightStr}
			</TruncateRight>
		</Fragment>
	);
};
