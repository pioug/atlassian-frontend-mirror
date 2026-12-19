import { $or } from '../../../$or';
import { adfMark } from '../../../adfMark';
import { adfNode } from '../../../adfNode';
import { adfToValidatorSpec } from '../../../transforms/adfToValidatorSpec/adfToValidatorSpec';
import type { ValidatorSpecNode } from '../../../transforms/adfToValidatorSpec/ValidatorSpec';

test('should correctly process marks', () => {
	const mark = adfMark('mark').define({});
	const child = adfNode('child').define({
		marks: [mark],
	});
	const node = adfNode('paragraph').define({
		root: true,
		content: [$or(child)],
	});
	const result = adfToValidatorSpec(node);
	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
	const childResult = result.child.json;
	expect((childResult as ValidatorSpecNode).props.marks).toEqual({
		type: 'array',
		items: ['mark'],
		optional: true,
	});
});

test('should not include ignored mark in the output', () => {
	const mark = adfMark('mark').define({});
	const ignoredMark = adfMark('ignoredMark').define({
		ignore: ['validator-spec'],
	});
	const child = adfNode('child').define({
		marks: [mark, ignoredMark],
	});
	const node = adfNode('paragraph').define({
		root: true,
		content: [$or(child)],
	});
	const result = adfToValidatorSpec(node);
	expect(result.ignoredMark).not.toBeDefined();
	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
	expect((result.child.json as ValidatorSpecNode).props.marks?.items).toEqual(['mark']);
});

test('should not have marks if they are not defined in DSL', () => {
	const child = adfNode('child').define({});
	const node = adfNode('paragraph').define({
		root: true,
		content: [$or(child)],
	});
	const result = adfToValidatorSpec(node);
	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
	expect((result.child.json as ValidatorSpecNode).props.marks).not.toBeDefined();
});

test('should not have marks if all marks in DSL are ignored', () => {
	const ignoredMark = adfMark('ignoredMark').define({
		ignore: ['validator-spec'],
	});
	const child = adfNode('child').define({
		marks: [ignoredMark],
	});
	const node = adfNode('paragraph').define({
		root: true,
		content: [$or(child)],
	});
	const result = adfToValidatorSpec(node);
	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
	expect((result.child.json as ValidatorSpecNode).props.marks).not.toBeDefined();
});

test('should support hasEmptyMarks', () => {
	const child = adfNode('child').define({
		marks: [],
		hasEmptyMarks: true,
	});
	const node = adfNode('paragraph').define({
		root: true,
		content: [$or(child)],
	});
	const result = adfToValidatorSpec(node);
	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
	expect((result.child.json as ValidatorSpecNode).props.marks).toEqual({
		items: [],
		optional: true,
		type: 'array',
	});
});

test('should wrap marks in an array if there is more than 1 mark', () => {
	const mark1 = adfMark('mark1').define({});
	const mark2 = adfMark('mark2').define({});
	const child = adfNode('child').define({
		marks: [mark1, mark2],
	});
	const node = adfNode('paragraph').define({
		root: true,
		content: [$or(child)],
	});
	const result = adfToValidatorSpec(node);
	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
	expect((result.child.json as ValidatorSpecNode).props.marks).toStrictEqual({
		items: [['mark1', 'mark2']],
		optional: true,
		type: 'array',
	});
});

test('should support noMarks', () => {
	const child = adfNode('child').define({
		marks: [],
		noMarks: true,
	});
	const node = adfNode('paragraph').define({
		root: true,
		content: [$or(child)],
	});
	const result = adfToValidatorSpec(node);
	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
	expect((result.child.json as ValidatorSpecNode).props.marks).toEqual({
		items: [],
		maxItems: 0,
		optional: true,
		type: 'array',
	});
});

// `codeBlock` and `expand` declare `noMarks` on its own, and the property is what tells a node that
// takes an empty `marks` array apart from one that takes no `marks` property at all.
test('should support noMarks without a marks list', () => {
	const child = adfNode('child').define({
		noMarks: true,
	});
	const node = adfNode('paragraph').define({
		root: true,
		content: [$or(child)],
	});
	const result = adfToValidatorSpec(node);
	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
	expect((result.child.json as ValidatorSpecNode).props.marks).toEqual({
		items: [],
		maxItems: 0,
		optional: true,
		type: 'array',
	});
});

test('should support a variant lifting noMarks off its base', () => {
	const mark = adfMark('mark').define({});
	const child = adfNode('child')
		.define({
			noMarks: true,
		})
		.variant('with_marks', {
			marks: [mark],
			noMarks: false,
		});
	const node = adfNode('paragraph').define({
		root: true,
		content: [$or(child.use('with_marks'))],
	});
	const result = adfToValidatorSpec(node);
	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
	expect((result.child_with_marks.json as [string, ValidatorSpecNode])[1].props.marks).toEqual({
		items: ['mark'],
		optional: true,
		type: 'array',
	});
});
