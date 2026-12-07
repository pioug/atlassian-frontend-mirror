import { removeMarks } from '../../sanitize/remove-marks';
import { removeNonAnnotationMarks } from '../../sanitize/remove-non-annotation-marks';

const annotation = { type: 'annotation', attrs: { id: 'thread', annotationType: 'inlineComment' } };
const strong = { type: 'strong' };

describe('removeMarks', () => {
	it('returns a copy with all marks removed', () => {
		const node = { type: 'hardBreak', marks: [annotation, strong] };

		expect(removeMarks(node)).toStrictEqual({ type: 'hardBreak' });
		expect(node.marks).toStrictEqual([annotation, strong]);
	});
});

describe('removeNonAnnotationMarks', () => {
	it('retains annotation attributes and keeps the input intact', () => {
		const attrs = { id: 'person' };
		const node = { type: 'mention', attrs, marks: [strong, annotation] };

		expect(removeNonAnnotationMarks(node)).toStrictEqual({
			type: 'mention',
			attrs,
			marks: [annotation],
		});
		expect(node.marks).toStrictEqual([strong, annotation]);
	});

	it('returns unmarked nodes without synthesizing a marks property', () => {
		const node = { type: 'date', attrs: { timestamp: '0' } };

		expect(removeNonAnnotationMarks(node)).toStrictEqual(node);
	});
});
