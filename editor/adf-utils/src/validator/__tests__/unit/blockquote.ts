import type { ADFEntity } from '../../../types';
import type { ErrorCallback } from '../../../types/validatorTypes';
import { createSpec, validator } from '../../validator';

// `blockquote_with_attrs` and `blockquote_with_attrs_root_only` are stage-0 variants. They add the
// `style`, `backgroundColor` and `markStyle` attributes, allow headings and aligned or small
// paragraphs, and (root only) the `breakout` mark.

const docWith = (...content: ADFEntity[]): ADFEntity => ({ type: 'doc', version: 1, content });

const text = (value: string): ADFEntity => ({ type: 'text', text: value });

const legacyQuote: ADFEntity = {
	type: 'blockquote',
	content: [{ type: 'paragraph', content: [text('Quoted text')] }],
};

const richQuote: ADFEntity = {
	type: 'blockquote',
	attrs: {
		localId: '3f1c2a8e0b7d',
		style: 'illustrative',
		backgroundColor: '#FFEDEB',
		markStyle: 'classic',
	},
	content: [
		{
			type: 'heading',
			attrs: { level: 3 },
			marks: [{ type: 'alignment', attrs: { align: 'center' } }],
			content: [text('Make it simple, but significant.')],
		},
		{
			type: 'paragraph',
			marks: [{ type: 'fontSize', attrs: { fontSize: 'small' } }],
			content: [{ type: 'text', text: 'Author name · Title', marks: [{ type: 'em' }] }],
		},
	],
};

const withBreakout = (quote: ADFEntity): ADFEntity => ({
	...quote,
	marks: [{ type: 'breakout', attrs: { mode: 'wide', width: 1200 } }],
});

const inTableCell = (node: ADFEntity): ADFEntity => ({
	type: 'table',
	content: [{ type: 'tableRow', content: [{ type: 'tableCell', attrs: {}, content: [node] }] }],
});

const inLayoutColumn = (node: ADFEntity): ADFEntity => ({
	type: 'layoutSection',
	content: [
		{ type: 'layoutColumn', attrs: { width: 50 }, content: [node] },
		{
			type: 'layoutColumn',
			attrs: { width: 50 },
			content: [{ type: 'paragraph', content: [text('Other column')] }],
		},
	],
});

describe('validator: blockquote with attrs,stage-0 caller', () => {
	let validate: ReturnType<typeof validator>;

	beforeEach(() => {
		validate = validator(undefined, undefined, { stage0: true });
	});

	it('still accepts an existing quote', () => {
		expect(() => validate(docWith(legacyQuote))).not.toThrow();
	});

	it('accepts a rich quote with headings, aligned and small text at the document root', () => {
		expect(() => validate(docWith(richQuote))).not.toThrow();
	});

	it('accepts a rich quote with a breakout mark at the document root', () => {
		expect(() => validate(docWith(withBreakout(richQuote)))).not.toThrow();
	});

	it('accepts an existing quote with a breakout mark at the document root', () => {
		expect(() => validate(docWith(withBreakout(legacyQuote)))).not.toThrow();
	});

	it('accepts a rich quote inside a table cell', () => {
		expect(() => validate(docWith(inTableCell(richQuote)))).not.toThrow();
	});

	it('accepts a rich quote inside a layout column', () => {
		expect(() => validate(docWith(inLayoutColumn(richQuote)))).not.toThrow();
	});

	it('rejects a breakout mark on a quote inside a layout column', () => {
		expect(() => validate(docWith(inLayoutColumn(withBreakout(richQuote))))).toThrow();
	});

	it('rejects a breakout mark on a quote inside a table cell', () => {
		expect(() => validate(docWith(inTableCell(withBreakout(richQuote))))).toThrow();
	});

	it('rejects a style value that is not in the enum', () => {
		expect(() => validate(docWith({ ...legacyQuote, attrs: { style: 'fancy' } }))).toThrow();
	});

	it('rejects a mark style value that is not in the enum', () => {
		expect(() => validate(docWith({ ...legacyQuote, attrs: { markStyle: 'bold' } }))).toThrow();
	});

	it('rejects a backgroundColor that is not a 6-digit hex value', () => {
		expect(() =>
			validate(docWith({ ...legacyQuote, attrs: { backgroundColor: 'red' } })),
		).toThrow();
	});

	it('still rejects a quote nested in a quote', () => {
		expect(() => validate(docWith({ ...richQuote, content: [legacyQuote] }))).toThrow();
	});
});

describe('validator: stage-0 blockquote repair', () => {
	// An unsupported mark lets the validator try the next child variant.
	const wrapInvalid: ErrorCallback = (entity, error, { isMark }) => ({
		type: isMark ? 'unsupportedMark' : 'unsupportedBlock',
		attrs: { originalValue: isMark ? error.meta : entity },
	});

	it.each([
		{ location: 'at the document root', input: docWith(withBreakout(richQuote)) },
		{ location: 'inside a table cell', input: docWith(inTableCell(richQuote)) },
	])('preserves a rich quote $location', ({ input }) => {
		const validate = validator(Object.keys(createSpec()), undefined, { stage0: true });

		expect(validate(input, wrapInvalid).entity).toEqual(input);
	});
});

describe('validator: blockquote with attrs,full-ADF caller', () => {
	let validate: ReturnType<typeof validator>;

	beforeEach(() => {
		validate = validator();
	});

	it('still accepts an existing quote', () => {
		expect(() => validate(docWith(legacyQuote))).not.toThrow();
	});

	it('rejects a heading inside a quote', () => {
		expect(() =>
			validate(
				docWith({
					type: 'blockquote',
					content: [{ type: 'heading', attrs: { level: 3 }, content: [text('Quote')] }],
				}),
			),
		).toThrow();
	});

	it('rejects the new attributes', () => {
		expect(() => validate(docWith({ ...legacyQuote, attrs: { style: 'pull' } }))).toThrow();
	});
});
