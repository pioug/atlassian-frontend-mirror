import { removeMarks } from '../../../sanitize/remove-marks';

const annotation = { type: 'annotation', attrs: { id: 'thread', annotationType: 'inlineComment' } };
const strong = { type: 'strong' };

describe('removeMarks', () => {
	it('returns a copy with all marks removed', () => {
		const node = { type: 'hardBreak', marks: [annotation, strong] };

		expect(removeMarks(node)).toStrictEqual({ type: 'hardBreak' });
		expect(node.marks).toStrictEqual([annotation, strong]);
	});
});
