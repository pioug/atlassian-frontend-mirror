import createJIRASchema from '@atlaskit/adf-schema/schema-jira';
import { JSONTransformer } from '@atlaskit/editor-json-transformer/JSONTransformer-2';
import type { JSONDocNode } from '@atlaskit/editor-json-transformer/types';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import { JIRATransformer } from '../..';

const transformer = new JSONTransformer();
const toJSON = (node: PMNode) => transformer.encode(node);

describe('Jira Transformer', () => {
	it('isolates successive encodes when reusing the transformer for an empty comment', () => {
		const transformer = new JIRATransformer(createJIRASchema({}));
		const populated = transformer.parse('<p>first<br>second</p>');

		expect(transformer.encode(populated)).toBe('<p>first<br />second</p>');
		expect(transformer.encode(transformer.parse('&nbsp;'))).toBe('');
		expect(transformer.encode(populated)).toBe('<p>first<br />second</p>');
	});

	describe('encode', () => {
		const standardEmptyAdf: JSONDocNode = {
			type: 'doc',
			version: 1,
			content: [],
		};

		it('should create a standard empty adf for empty JIRA', () => {
			const schema = createJIRASchema({
				allowBlockQuote: true,
				allowLists: true,
			});
			const jiraTransformer = new JIRATransformer(schema);

			expect(toJSON(jiraTransformer.parse(''))).toEqual(standardEmptyAdf);
		});
	});
});
