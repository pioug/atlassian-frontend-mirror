import { JSONTransformer, nodeToJSON, SchemaStage } from '../../index';
import * as legacy from '../../jsonTransformer';

describe('JSON transformer exports', () => {
	it('preserves the original subpath exports for existing callers', () => {
		expect(legacy.JSONTransformer).toBe(JSONTransformer);
		expect(legacy.SchemaStage).toBe(SchemaStage);
		expect(legacy.toJSON).toBe(nodeToJSON);
	});
});
