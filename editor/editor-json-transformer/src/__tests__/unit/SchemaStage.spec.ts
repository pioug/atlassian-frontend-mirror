import { SchemaStage } from '../../index';

describe('JSON transformer exports', () => {
	it('exposes the two schema stage names accepted by callers', () => {
		expect(SchemaStage.FINAL).toBe('final');
		expect(SchemaStage.STAGE_0).toBe('stage0');
	});
});
