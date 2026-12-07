import { Schema } from '@atlaskit/editor-prosemirror/model';

import { JSONTransformer } from '../../JSONTransformer-2';
import { SchemaStage } from '../../SchemaStage';
import type { JSONDocNode } from '../../types';

describe('JSONTransformer parsing', () => {
	const emptyDoc: JSONDocNode = { type: 'doc', version: 1, content: [] };

	it('uses the supplied schema when no stage is selected', () => {
		const schema = new Schema({
			nodes: {
				doc: { content: 'paragraph+' },
				paragraph: { content: 'text*' },
				text: {},
			},
		});

		const document = new JSONTransformer(schema).parse(emptyDoc);
		expect(document.type.schema).toBe(schema);
		expect(document.childCount).toBe(1);
		expect(document.firstChild?.type.name).toBe('paragraph');
	});

	it.each([SchemaStage.FINAL, SchemaStage.STAGE_0])(
		'creates an editable empty paragraph for %s',
		(stage) => {
			const doc = new JSONTransformer().parse(emptyDoc, stage);

			expect(doc.type.name).toBe('doc');
			expect(doc.childCount).toBe(1);
			expect(doc.firstChild?.type.name).toBe('paragraph');
			expect(doc.firstChild?.childCount).toBe(0);
		},
	);
});
