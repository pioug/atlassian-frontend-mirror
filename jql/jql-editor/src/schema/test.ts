import { ResolvedPos } from '@atlaskit/editor-prosemirror/model';

import { clipboardTextParser } from './clipboardTextParser';
import { clipboardTextSerializer } from './clipboardTextSerializer';

const testCases = [
	'',
	'issuetype = bug',
	'\n\n\nissuetype = bug\n\n\n',
	'   issuetype = bug    ',
	'issuetype = bug\n',
	'issuetype = bug\n\n\n',
	'issuetype = bug\n\n\nand status = open',
];

describe('clipboard text serializer and parser', () => {
	for (const index in testCases) {
		it(`should parse to PM Slice and be serialised back to text: Case ${index}`, () => {
			const testCase = testCases[index];
			// @ts-ignore incorrect constructor type definition
			const pos = new ResolvedPos(0, [], 0);
			// @ts-expect-error - TS2345 - Argument of type 'string | undefined' is not assignable to parameter of type 'string'.
			const slice = clipboardTextParser(testCase, pos);
			expect(clipboardTextSerializer(slice)).toEqual(testCase);
		});
	}
});
