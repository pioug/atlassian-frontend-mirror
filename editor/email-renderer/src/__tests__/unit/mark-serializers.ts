import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import type { Mark } from '@atlaskit/editor-prosemirror/model';

import { applyMarks } from '../../apply-marks';
import { markSerializers } from '../../entry-points/mark-serializers';
import alignment from '../../marks/alignment';
import backgroundColor from '../../marks/background-color';
import code from '../../marks/code';
import em from '../../marks/em';
import indentation from '../../marks/indentation';
import link from '../../marks/link';
import strike from '../../marks/strike';
import strong from '../../marks/strong';
import subsup from '../../marks/subsup';
import textColor from '../../marks/text-color';
import underline from '../../marks/underline';

describe('markSerializers', () => {
	it('should map every key to a function', () => {
		Object.keys(markSerializers).forEach((key) => {
			expect(typeof markSerializers[key]).toBe('function');
		});
	});

	it('should have exactly the expected keys', () => {
		expect(Object.keys(markSerializers).sort()).toEqual([
			'action',
			'alignment',
			'annotation',
			'backgroundColor',
			'breakout',
			'code',
			'em',
			'indentation',
			'link',
			'strike',
			'strong',
			'subsup',
			'textColor',
			'underline',
		]);
	});

	it.each(['action', 'annotation', 'breakout'])(
		'should return the text unchanged for %s',
		(name) => {
			const mark = { type: { name } } as unknown as ReturnType<
				typeof defaultSchema.marks.strong.create
			>;

			// @ts-expect-error TS2722: current noUncheckedIndexedAccess diagnostic.
			expect(markSerializers[name]({ mark, text: 'plain' })).toBe('plain');
		},
	);

	it('should map named marks to their serializers', () => {
		expect(markSerializers.alignment).toBe(alignment);
		expect(markSerializers.backgroundColor).toBe(backgroundColor);
		expect(markSerializers.code).toBe(code);
		expect(markSerializers.em).toBe(em);
		expect(markSerializers.indentation).toBe(indentation);
		expect(markSerializers.link).toBe(link);
		expect(markSerializers.strike).toBe(strike);
		expect(markSerializers.strong).toBe(strong);
		expect(markSerializers.subsup).toBe(subsup);
		expect(markSerializers.textColor).toBe(textColor);
		expect(markSerializers.underline).toBe(underline);
	});
});

describe('applyMarks', () => {
	it('should return the text unchanged when there are no marks', () => {
		expect(applyMarks([], 'text')).toBe('text');
	});

	it('should apply a single mark', () => {
		const marks = [defaultSchema.marks.strong.create()];

		expect(applyMarks(marks, 'text')).toBe('<span class="csg-mark-strong">text</span>');
	});

	it('should apply several marks in order, wrapping earlier marks inside later ones', () => {
		const marks = [defaultSchema.marks.strong.create(), defaultSchema.marks.em.create()];

		expect(applyMarks(marks, 'text')).toBe(
			'<span class="csg-mark-em"><span class="csg-mark-strong">text</span></span>',
		);
	});

	it('should apply the marks in the reverse order when the order is reversed', () => {
		const marks = [defaultSchema.marks.em.create(), defaultSchema.marks.strong.create()];

		expect(applyMarks(marks, 'text')).toBe(
			'<span class="csg-mark-strong"><span class="csg-mark-em">text</span></span>',
		);
	});

	it('should ignore a mark with an unknown type', () => {
		const unknown = { type: { name: 'doesNotExist' } } as unknown as Mark;
		const marks = [unknown, defaultSchema.marks.strong.create()];

		expect(applyMarks(marks, 'text')).toBe('<span class="csg-mark-strong">text</span>');
	});

	it('should pass the context through to the link mark', () => {
		const marks = [defaultSchema.marks.link.create({ href: '/page' })];

		expect(applyMarks(marks, 'text', { baseURL: 'https://example.com' })).toBe(
			'<a href="https://example.com/page" class="csg-mark-link">text</a>',
		);
	});
});
