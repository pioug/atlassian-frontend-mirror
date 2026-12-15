import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { code as codeMark, doc, p } from '@atlaskit/editor-test-helpers/doc-builder';

import { code } from '../../../../encoder/marks/code';
import { adf2wiki, wiki2adf } from '../../_test-helpers';

describe('wiki formatting attributes', () => {
	it('preserves markup characters inside the inline code delimiters', () => {
		expect(code('x[0]!', {})).toBe('{{x[0]!}}');
	});
});

describe('Monospace round trips', () => {
	describe('ADF => WikiMarkup => ADF - Monospace', () => {
		test('should convert monospace node with attachment link', () => {
			adf2wiki(doc(p(codeMark('[^link.txt]')))(defaultSchema));
		});

		test('should convert monospace node with bold', () => {
			adf2wiki(doc(p(codeMark('*formatting*')))(defaultSchema));
		});

		test('should convert monospace node with italic', () => {
			adf2wiki(doc(p(codeMark('_formatting_')))(defaultSchema));
		});

		test('should convert monospace node with underline', () => {
			adf2wiki(doc(p(codeMark('+formatting+')))(defaultSchema));
		});

		test('should convert monospace node with ruler', () => {
			adf2wiki(doc(p(codeMark('-----')))(defaultSchema));
		});

		test('should convert monospace node with bullet list', () => {
			adf2wiki(doc(p(codeMark('* abc')))(defaultSchema));
		});
	});

	describe('WikiMarkup => ADF => WikiMarkup - Monospace', () => {
		test('preserves attachment link syntax as inline code text', () => {
			wiki2adf('{{[^link.txt]}}');
		});

		test('preserves bold delimiters as inline code text', () => {
			wiki2adf('{{*formatting*}}');
		});

		test('preserves italic delimiters as inline code text', () => {
			wiki2adf('{{_formatting_}}');
		});
		test('preserves underline delimiters as inline code text', () => {
			wiki2adf('{{+formatting+}}');
		});
		test('preserves horizontal rule syntax as inline code text', () => {
			wiki2adf('{{-----}}');
		});
		test('preserves bullet list syntax as inline code text', () => {
			wiki2adf('{{* abc}}');
		});
	});
});
