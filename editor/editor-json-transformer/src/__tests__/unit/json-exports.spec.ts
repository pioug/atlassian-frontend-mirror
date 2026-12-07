import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { JSONTransformer, nodeToJSON, SchemaStage } from '../../index';
import * as legacy from '../../jsonTransformer';

describe('JSON transformer exports', () => {
	it('preserves the original subpath exports for existing callers', () => {
		expect(legacy.JSONTransformer).toBe(JSONTransformer);
		expect(legacy.SchemaStage).toBe(SchemaStage);
		expect(legacy.toJSON).toBe(nodeToJSON);
	});

	it('exposes the two schema stage names accepted by callers', () => {
		expect(SchemaStage.FINAL).toBe('final');
		expect(SchemaStage.STAGE_0).toBe('stage0');
	});

	it('serializes a single text node through the package export', () => {
		expect(nodeToJSON(defaultSchema.text('Text'))).toStrictEqual({ type: 'text', text: 'Text' });
	});
});
