import type { Mark } from '@atlaskit/editor-prosemirror/model';

import { markSerializers } from './entry-points/mark-serializers';
import type { MetaDataContext } from './interfaces';

export const applyMarks = (
	marks: readonly Mark[],
	text: string,
	context?: MetaDataContext,
): string => {
	let output = text;
	for (const mark of marks) {
		// ignore marks with unknown type
		if (markSerializers[mark.type.name]) {
			// @ts-expect-error TS2722: current noUncheckedIndexedAccess diagnostic.
			output = markSerializers[mark.type.name]({ mark, text: output, context });
		}
	}

	return output;
};
