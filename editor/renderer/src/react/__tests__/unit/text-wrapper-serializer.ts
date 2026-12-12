// `TextWrapper` renders no position information into the DOM, so the serializer's output is
// asserted through the props it hands the component.
jest.mock('../../nodes/text-wrapper', () => ({
	__esModule: true,
	default: jest.fn(() => null),
}));

import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import { renderWithIntl } from '@atlaskit/editor-test-helpers/rtl';

import { ReactSerializer } from '../../../entry-points/serializer-default';
import TextWrapperComponent from '../../nodes/text-wrapper';
import { complexDocument as doc } from './__fixtures__/documents';

const textWrapper = TextWrapperComponent as unknown as jest.Mock;

describe('Renderer - ReactSerializer - TextWrapperComponent', () => {
	let docFromSchema: PMNode;

	beforeAll(() => {
		docFromSchema = schema.nodeFromJSON(doc);
	});

	beforeEach(() => {
		textWrapper.mockClear();
	});

	describe('when surroundTextNodesWithTextWrapper is true', () => {
		it('should match TextWrapper position props with ProseMirror node positions', () => {
			const reactSerializer = new ReactSerializer({
				surroundTextNodesWithTextWrapper: true,
			});

			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			renderWithIntl(reactSerializer.serializeFragment(docFromSchema.content) as any);

			let index = 0;
			docFromSchema.nodesBetween(0, docFromSchema.nodeSize - 2, (node, pos) => {
				if (node.type.name === 'codeBlock') {
					return false;
				}

				if (!node.isText) {
					return true;
				}

				const elementProps = textWrapper.mock.calls[index][0];

				index++;

				expect(node.text).toBe(elementProps.children);
				expect(pos).toBe(elementProps.startPos);
				expect(pos + node.nodeSize).toBe(elementProps.endPos);
			});
		});
	});

	describe('plainTextFastPath prop', () => {
		const expectPropOnEveryWrapper = (expected: boolean, allowTextFastPath?: boolean) => {
			const reactSerializer = new ReactSerializer({
				surroundTextNodesWithTextWrapper: true,
				allowTextFastPath,
			});

			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			renderWithIntl(reactSerializer.serializeFragment(docFromSchema.content) as any);

			expect(textWrapper).toHaveBeenCalled();
			for (const call of textWrapper.mock.calls) {
				expect(call[0].plainTextFastPath).toBe(expected);
			}
		};

		it('should pass plainTextFastPath=true to every TextWrapper when allowTextFastPath is true', () => {
			expectPropOnEveryWrapper(true, true);
		});

		it('should pass plainTextFastPath=false to every TextWrapper when allowTextFastPath is false', () => {
			expectPropOnEveryWrapper(false, false);
		});

		it('should pass plainTextFastPath=false to every TextWrapper by default', () => {
			expectPropOnEveryWrapper(false);
		});
	});

	describe('when surroundTextNodesWithTextWrapper is false', () => {
		it('should not create a text wrapper for each text content', () => {
			const reactSerializer = new ReactSerializer({
				surroundTextNodesWithTextWrapper: false,
			});

			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			renderWithIntl(reactSerializer.serializeFragment(docFromSchema.content) as any);

			expect(textWrapper).not.toHaveBeenCalled();
		});
	});
});
